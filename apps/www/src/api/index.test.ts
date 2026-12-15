import { expect, test } from "vite-plus/test";

import app from "./index";

test("answers a health check", async () => {
  const response = await app.request("/api/health");

  expect(await response.json()).toEqual({ status: "ok" });
});

test("answers an unknown endpoint with the error shape", async () => {
  const response = await app.request("/api/nothing-here");

  expect(response.status).toBe(404);
  expect(await response.json()).toEqual({ error: { code: 404, message: "No such endpoint." } });
});

test("sends security headers", async () => {
  const response = await app.request("/api/health");

  expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  expect(response.headers.get("x-frame-options")).toBe("SAMEORIGIN");
});
