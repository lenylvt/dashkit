import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { secureHeaders } from "hono/secure-headers";

import { projectRoutes } from "./features/projects/routes";
import { setupRoutes } from "./features/setup/routes";
import type { AppEnv } from "./lib/app-env";
import { createAuth } from "./lib/auth";
import { limitWrites } from "./lib/rate-limit";
import { withSession } from "./lib/session";

const app = new Hono<AppEnv>();

app.use("/api/*", secureHeaders());
// Better Auth checks the Origin of every write itself, and limits sign-in attempts in D1.
app.on(["GET", "POST"], "/api/auth/*", (c) => createAuth(c.env, c.req.raw).handler(c.req.raw));
app.use("/api/*", withSession, limitWrites);

// Mount each feature here, chained so AppType carries every route.
const routes = app
  .get("/api/health", (c) => c.json({ status: "ok" }))
  .route("/api/setup", setupRoutes)
  .route("/api/projects", projectRoutes);

app.notFound((c) => c.json({ error: { code: 404, message: "No such endpoint." } }, 404));

app.onError((error, c) => {
  if (error instanceof HTTPException) {
    return c.json({ error: { code: error.status, message: error.message } }, error.status);
  }
  console.error(error);
  return c.json({ error: { code: 500, message: "Something went wrong on our side." } }, 500);
});

export type AppType = typeof routes;
export default app;
