import { useRef, useState } from "react";

import type { ChatMessage } from "@/shared/ai";
import { api } from "@/web/lib/api";

/** `streaming` while the answer is being written; `failed` keeps the conversation for a retry. */
export type ChatStatus = "idle" | "streaming" | "failed";

/**
 * A conversation with the assistant: `send` shows the question at once, then the answer as it is
 * written. `stop` ends the answer where it is; `retry` asks the last question again.
 */
export function useAiChat() {
  const [messages, setMessages] = useState<Array<ChatMessage>>([]);
  const [status, setStatus] = useState<ChatStatus>("idle");
  const abort = useRef<AbortController | undefined>(undefined);

  const ask = async (conversation: Array<ChatMessage>) => {
    const controller = new AbortController();
    abort.current = controller;
    setStatus("streaming");
    setMessages([...conversation, { role: "assistant", content: "" }]);
    try {
      const response = await api.api.ai.chat.$post(
        { json: { messages: conversation } },
        { init: { signal: controller.signal } },
      );
      if (!response.ok || response.body === null) {
        throw new Error(`The assistant answered ${response.status}`);
      }
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let answer = "";
      for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
        answer += chunk.value;
        const written = answer;
        setMessages([...conversation, { role: "assistant", content: written }]);
      }
      setStatus("idle");
    } catch (error) {
      if (controller.signal.aborted) {
        setStatus("idle");
        return;
      }
      setMessages(conversation);
      setStatus("failed");
      throw error;
    }
  };

  return {
    messages,
    status,
    send: (text: string) => ask([...messages, { role: "user", content: text }]),
    retry: () => ask(messages),
    stop: () => abort.current?.abort(),
  };
}
