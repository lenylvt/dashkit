import { createMiddleware } from "hono/factory";
import { HTTPException } from "hono/http-exception";

import { createAuth } from "./auth";
import type { AuthSession } from "./auth";

/** Behind requireUser: the person and their session are known. */
export type SignedInEnv = {
  Bindings: Env;
  Variables: { user: AuthSession["user"]; session: AuthSession["session"] };
};

/**
 * Answers 401 unless someone is signed in, and puts them on the context: past it,
 * c.get("user") is the person. The session cookie is cached, so this is rarely a D1 read.
 */
export const requireUser = createMiddleware<SignedInEnv>(async (c, next) => {
  const result = await createAuth(c.env, c.req.raw).api.getSession({ headers: c.req.raw.headers });
  if (result === null) {
    throw new HTTPException(401, { message: "Sign in to continue." });
  }
  c.set("user", result.user);
  c.set("session", result.session);
  await next();
});

/** Answers 403 unless the signed-in person is an admin. Put it after requireUser. */
export const requireAdmin = createMiddleware<SignedInEnv>(async (c, next) => {
  if (c.get("user").role !== "admin") {
    throw new HTTPException(403, { message: "Only an admin can do this." });
  }
  await next();
});
