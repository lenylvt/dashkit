import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { csrf } from "hono/csrf";
import { HTTPException } from "hono/http-exception";
import { requestId } from "hono/request-id";
import { secureHeaders } from "hono/secure-headers";

import { features } from "./features.gen";
import type { AppEnv } from "./lib/app-env";

// JSON bodies stay small; only multipart uploads may be larger, and each upload route still checks
// its own limit (files: 10 MB) with a message that says so.
const MAX_JSON_BYTES = 1024 * 1024;
const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;

const FALLBACK_MESSAGES: Record<number, string> = {
  403: "This request came from another site, so it was refused.",
  413: "The request is too large.",
};

const app = new Hono<AppEnv>();

app.use(
  "/api/*",
  // Cloudflare's ray id when there is one, so a log line leads to the request in the dashboard.
  requestId({ generator: (c) => c.req.header("cf-ray") ?? crypto.randomUUID() }),
  secureHeaders(),
  // Sessions are cookies, so a form on another site must not post with them. JSON requests are
  // already covered by CORS preflight; a webhook from another site gets its own csrf({ origin }).
  csrf(),
  (c, next) =>
    bodyLimit({
      maxSize: c.req.header("content-type")?.startsWith("multipart/form-data")
        ? MAX_UPLOAD_BYTES
        : MAX_JSON_BYTES,
      onError: () => {
        throw new HTTPException(413, { message: FALLBACK_MESSAGES[413] });
      },
    })(c, next),
);

// Each folder of src/api/features with a routes.ts mounts itself at /api/<folder> (features.gen.ts).
const routes = app.get("/api/health", (c) => c.json({ status: "ok" })).route("/api", features);

app.notFound((c) => c.json({ error: { code: 404, message: "No such endpoint." } }, 404));

app.onError((error, c) => {
  if (error instanceof HTTPException) {
    const message = error.message || FALLBACK_MESSAGES[error.status] || "The request was refused.";
    return c.json({ error: { code: error.status, message } }, error.status);
  }
  // One JSON line per failure: Workers Logs indexes its fields, so it can be filtered by path or id.
  console.error({
    message: error.message,
    stack: error.stack,
    path: c.req.path,
    method: c.req.method,
    requestId: c.get("requestId"),
  });
  return c.json({ error: { code: 500, message: "Something went wrong on our side." } }, 500);
});

export type AppType = typeof routes;
export default app;
