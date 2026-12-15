import { Hono } from "hono";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";
import { afterAll, beforeAll, expect, test } from "vite-plus/test";

import { recordRequests, track } from "./analytics";

let miniflare: Miniflare;
let env: Env;

beforeAll(async () => {
  // A real Analytics Engine binding, run by workerd: writes are accepted and kept locally.
  miniflare = new Miniflare(
    convertV4MiniflareOptions({
      modules: true,
      script: "export default { fetch: () => new Response(null, { status: 404 }) };",
      compatibilityDate: "2026-11-01",
      analyticsEngineDatasets: { EVENTS: { dataset: "dashkit-events" } },
    }),
  );
  env = await miniflare.getBindings<Env>();
});

afterAll(async () => {
  await miniflare.dispose();
});

test("tracks an event without blocking or throwing", () => {
  expect(() => track(env, { name: "invoice.sent", who: "user-1", value: 120 })).not.toThrow();
});

test("records a request and leaves its response untouched", async () => {
  const app = new Hono<{ Bindings: Env }>()
    .use(recordRequests)
    .get("/invoices/:id", (c) => c.json({ id: c.req.param("id") }));

  const response = await app.request("/invoices/42", {}, env);

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ id: "42" });
});
