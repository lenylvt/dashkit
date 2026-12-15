import { createMiddleware } from "hono/factory";
import { HTTPException } from "hono/http-exception";

import type { AppEnv } from "./app-env";

const READS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Limits writes per person (or per address before sign-in) with the API_RATE_LIMIT binding: a
 * runaway script gets 429 instead of filling D1. Reads are not limited; the cache absorbs them.
 */
export const limitWrites = createMiddleware<AppEnv>(async (c, next) => {
  if (!READS.has(c.req.method)) {
    const key = c.get("user")?.id ?? c.req.header("cf-connecting-ip") ?? "anonymous";
    const { success: isAllowed } = await c.env.API_RATE_LIMIT.limit({ key });
    if (!isAllowed) {
      throw new HTTPException(429, {
        message: "Too many changes at once. Wait a minute and retry.",
      });
    }
  }
  await next();
});
