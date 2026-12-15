import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { secureHeaders } from "hono/secure-headers";

import { features } from "./features.gen";
import type { AppEnv } from "./lib/app-env";

const app = new Hono<AppEnv>();

app.use("/api/*", secureHeaders());

// Each folder of src/api/features with a routes.ts mounts itself at /api/<folder> (features.gen.ts).
const routes = app.get("/api/health", (c) => c.json({ status: "ok" })).route("/api", features);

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
