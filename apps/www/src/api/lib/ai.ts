import { z } from "zod";

import type { ChatMessage } from "@/shared/ai";

/** One place to change the model: Workers AI's catalog lists the others (dash.cloudflare.com → AI). */
export const CHAT_MODEL = "@cf/meta/llama-4-scout-17b-16e-instruct";

const SYSTEM_PROMPT =
  "You are the assistant of a business dashboard. Answer briefly and plainly. Say when you do not know.";

const chunkSchema = z.object({ response: z.string().nullish() });
const streamSchema = z.instanceof(ReadableStream<Uint8Array>);

/**
 * Workers AI streams server-sent events (`data: {"response":"…"}`); the page only needs the text.
 * Lines can split across chunks, so the tail of each chunk waits for the next one.
 */
export function eventStreamToText() {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let pending = "";
  const emit = (line: string, controller: TransformStreamDefaultController<Uint8Array>) => {
    const data = /^data: ?(.*)$/.exec(line.trim())?.[1];
    if (data === undefined || data === "[DONE]") {
      return;
    }
    try {
      const value: unknown = JSON.parse(data);
      const text = chunkSchema.safeParse(value).data?.response;
      if (text !== undefined && text !== null && text !== "") {
        controller.enqueue(encoder.encode(text));
      }
    } catch {
      // A malformed event carries no text worth showing.
    }
  };
  return new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      const lines = (pending + decoder.decode(chunk, { stream: true })).split("\n");
      pending = lines.pop() ?? "";
      for (const line of lines) {
        emit(line, controller);
      }
    },
    flush(controller) {
      emit(pending + decoder.decode(), controller);
    },
  });
}

/**
 * Streams the model's answer as plain text. Every call goes through AI Gateway (`AI_GATEWAY`):
 * logs, cost and rate limits in one dashboard; "default" is created on the first call.
 */
export async function streamChat(env: Env, messages: ReadonlyArray<ChatMessage>) {
  const stream = await env.AI.run(
    CHAT_MODEL,
    { messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages], stream: true },
    { gateway: { id: env.AI_GATEWAY } },
  );
  // With stream: true the model answers with a byte stream of events.
  return streamSchema.parse(stream).pipeThrough(eventStreamToText());
}
