import { Hono } from "hono";

import type { AppEnv } from "@/api/lib/app-env";
import { createAuth } from "@/api/lib/auth";

/**
 * Better Auth's endpoints under /api/auth: sign-in, sessions, sign-out and the admin actions. It
 * checks the Origin of every write itself and limits sign-in attempts in D1.
 */
export const routes = new Hono<AppEnv>().on(["GET", "POST"], "/*", (c) =>
  createAuth(c.env, c.req.raw).handler(c.req.raw),
);
