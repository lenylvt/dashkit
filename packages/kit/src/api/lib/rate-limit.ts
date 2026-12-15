import type { Context, Env as HonoEnv } from "hono";
import { createMiddleware } from "hono/factory";
import { HTTPException } from "hono/http-exception";

const READS = new Set(["GET", "HEAD", "OPTIONS"]);

/** The caller's address, for requests made before anyone is known. */
export function clientAddress(c: Context) {
  return c.req.header("cf-connecting-ip") ?? "anonymous";
}

/**
 * Limits writes per key with the API_RATE_LIMIT binding (60 a minute): a runaway script gets 429
 * instead of filling D1. Key by person where one is known (`(c) => c.get("user").id`), so people
 * behind one office address do not share a budget. Reads are not limited.
 */
export function limitWrites<E extends HonoEnv & { Bindings: Env }>(
  keyOf: (c: Context<E>) => string = clientAddress,
) {
  return createMiddleware<E>(async (c, next) => {
    if (!READS.has(c.req.method)) {
      const { success: isAllowed } = await c.env.API_RATE_LIMIT.limit({ key: keyOf(c) });
      if (!isAllowed) {
        throw new HTTPException(429, {
          message: "Too many changes at once. Wait a minute and retry.",
        });
      }
    }
    await next();
  });
}
