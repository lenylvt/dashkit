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

test("refuses a form posted from another site", async () => {
  const response = await app.request("/api/health", {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      origin: "https://evil.example",
    },
    body: "a=1",
  });

  expect(response.status).toBe(403);
  expect(await response.json()).toEqual({
    error: { code: 403, message: "This request came from another site, so it was refused." },
  });
});

test("refuses a JSON body over 1 MB", async () => {
  const response = await app.request("/api/health", {
    method: "POST",
    headers: { "content-type": "application/json", origin: "http://localhost" },
    body: JSON.stringify({ padding: "x".repeat(1024 * 1024) }),
  });

  expect(response.status).toBe(413);
});

test("tags each response with a request id", async () => {
  const response = await app.request("/api/health");

  expect(response.headers.get("x-request-id")).toMatch(/.+/);
});
