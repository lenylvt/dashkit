import { Miniflare, convertV4MiniflareOptions } from "miniflare";
import { afterAll, beforeAll, expect, test } from "vite-plus/test";

import app from "../../index";

let miniflare: Miniflare;
let env: Env;

beforeAll(async () => {
  // A real version metadata binding, run by workerd.
  miniflare = new Miniflare(
    convertV4MiniflareOptions({
      modules: true,
      script: "export default { fetch: () => new Response(null, { status: 404 }) };",
      compatibilityDate: "2026-11-01",
      versionMetadata: "VERSION",
    }),
  );
  env = await miniflare.getBindings<Env>();
});

afterAll(async () => {
  await miniflare.dispose();
});

test("says which version answers", async () => {
  const response = await app.request("/api/version", {}, env);

  expect(response.status).toBe(200);
  const body: unknown = await response.json();
  expect(body).toMatchObject({ id: expect.any(String) });
});
