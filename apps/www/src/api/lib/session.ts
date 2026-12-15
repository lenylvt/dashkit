import { createMiddleware } from "hono/factory";
import { HTTPException } from "hono/http-exception";

import type { AppEnv, SignedInEnv } from "./app-env";
import { createAuth } from "./auth";

/** Puts the request's session on the context (c.get("user")), or null. Mounted once on /api/*. */
export const withSession = createMiddleware<AppEnv>(async (c, next) => {
  const result = await createAuth(c.env, c.req.raw).api.getSession({ headers: c.req.raw.headers });
  c.set("user", result?.user ?? null);
  c.set("session", result?.session ?? null);
  await next();
});

/** Answers 401 unless someone is signed in; past it, c.get("user") is never null. */
export const requireUser = createMiddleware<SignedInEnv>(async (c, next) => {
  if (!c.get("user") || !c.get("session")) {
    throw new HTTPException(401, { message: "Sign in to continue." });
  }
  await next();
});

/** Answers 403 unless the signed-in person is an admin. Put it after requireUser. */
export const requireAdmin = createMiddleware<SignedInEnv>(async (c, next) => {
  if (c.get("user").role !== "admin") {
    throw new HTTPException(403, { message: "Only an admin can do this." });
  }
  await next();
});
