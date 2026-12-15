import { Hono } from "hono";

import { chatRequestSchema } from "@/shared/ai";

import { streamChat } from "../../lib/ai";
import { limitWrites } from "../../lib/rate-limit";
import { requireUser } from "../../lib/session";
import type { SignedInEnv } from "../../lib/session";
import { validate } from "../../lib/validate";

/** POST /api/ai/chat: the assistant's answer, streamed as plain text while it is written. */
export const routes = new Hono<SignedInEnv>()
  .use(requireUser)
  .use(limitWrites<SignedInEnv>((c) => c.get("user").id))
  .post("/chat", validate("json", chatRequestSchema), async (c) => {
    const text = await streamChat(c.env, c.req.valid("json").messages);
    return new Response(text, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "no-store",
        // Lets proxies pass each piece on at once instead of buffering the answer.
        "x-content-type-options": "nosniff",
      },
    });
  });
