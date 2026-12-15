import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { HttpResponse, http } from "msw";
import { setupServer } from "msw/node";
import { afterAll, beforeAll, expect, test } from "vite-plus/test";

import { requireTurnstile } from "./turnstile";

// Cloudflare's siteverify, faked at the network's edge: "good-token" is genuine, the rest is not.
const server = setupServer(
  http.post("https://challenges.cloudflare.com/turnstile/v0/siteverify", async ({ request }) => {
    const form = await request.formData();
    const isGenuine = form.get("secret") === "test-secret" && form.get("response") === "good-token";
    return HttpResponse.json({
      success: isGenuine,
      "error-codes": isGenuine ? [] : ["invalid-input-response"],
    });
  }),
);

beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
});

afterAll(() => {
  server.close();
});

const app = new Hono<{ Bindings: { TURNSTILE_SECRET_KEY: string } }>()
  .use(requireTurnstile)
  .post("/contact", (c) => c.json({ sent: true }))
  .onError((error, c) =>
    error instanceof HTTPException
      ? c.json({ status: error.status }, error.status)
      : c.json({}, 500),
  );

const send = (token?: string) =>
  app.request(
    "/contact",
    { method: "POST", headers: token === undefined ? {} : { "cf-turnstile-response": token } },
    { TURNSTILE_SECRET_KEY: "test-secret" },
  );

test("lets a request with a genuine token through", async () => {
  const response = await send("good-token");

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ sent: true });
});

test("refuses a request without a token or with a bad one", async () => {
  expect((await send()).status).toBe(403);
  expect((await send("forged-token")).status).toBe(403);
});
