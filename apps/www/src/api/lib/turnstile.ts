import { createMiddleware } from "hono/factory";
import { HTTPException } from "hono/http-exception";
import { z } from "zod";

const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

const outcomeSchema = z.object({
  success: z.boolean(),
  "error-codes": z.array(z.string()).default([]),
});

/**
 * Asks Cloudflare whether a Turnstile token is genuine and unused. A token proves one form
 * submission: it is single-use and expires after five minutes.
 */
export async function verifyTurnstile(secret: string, token: string, ip?: string) {
  const body = new FormData();
  body.set("secret", secret);
  body.set("response", token);
  if (ip !== undefined) {
    body.set("remoteip", ip);
  }
  const response = await fetch(SITEVERIFY, { method: "POST", body });
  if (!response.ok) {
    throw new Error(`Turnstile answered ${response.status}`);
  }
  return outcomeSchema.parse(await response.json());
}

/**
 * Lets a request through only with a valid Turnstile token in the `cf-turnstile-response` header,
 * as the Turnstile component's onToken gives it. Use it on public forms that create things.
 */
export const requireTurnstile = createMiddleware<{ Bindings: { TURNSTILE_SECRET_KEY: string } }>(
  async (c, next) => {
    const token = c.req.header("cf-turnstile-response");
    if (token === undefined || token === "") {
      throw new HTTPException(403, { message: "Confirm you are a person, then try again." });
    }
    const outcome = await verifyTurnstile(
      c.env.TURNSTILE_SECRET_KEY,
      token,
      c.req.header("cf-connecting-ip"),
    );
    if (!outcome.success) {
      throw new HTTPException(403, { message: "Confirm you are a person, then try again." });
    }
    await next();
  },
);
