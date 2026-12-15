import { Hono } from "hono";

import type { AppEnv } from "@/api/lib/app-env";
import { createAuth } from "@/api/lib/auth";

/**
 * Better Auth's endpoints under /api/auth: sign-in links, passkeys, sessions, sign-out and the
 * admin actions. It checks the Origin of every write itself and limits sign-in attempts in D1.
 */
export const routes = new Hono<AppEnv>().on(["GET", "POST"], "/*", async (c) => {
  const response = await createAuth(c.env, c.req.raw).handler(c.req.raw);
  // A link refused for who it belongs to was opened in a browser: show the sign-in page with the
  // reason, not a JSON error.
  if (c.req.path.endsWith("/magic-link/verify") && response.status === 403) {
    return c.redirect("/sign-in?error=ACCESS_DENIED");
  }
  return response;
});
