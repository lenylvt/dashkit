import { afterAll, beforeAll, describe, expect, test } from "vite-plus/test";

import { createTestEnv, sessionCookie } from "@/api/lib/test-env.test-utils";

let testEnv: Awaited<ReturnType<typeof createTestEnv>>;

beforeAll(async () => {
  testEnv = await createTestEnv();
});

afterAll(async () => {
  await testEnv.dispose();
});

const signUp = (email: string) =>
  testEnv.request("/api/auth/sign-up/email", {
    method: "POST",
    body: JSON.stringify({ name: "Ada Lovelace", email, password: "correct horse battery" }),
  });

describe("the first account", () => {
  test("is offered while the workspace is empty", async () => {
    const response = await testEnv.request("/api/setup");

    expect(await response.json()).toEqual({ isWorkspaceEmpty: true });
  });

  test("belongs to the owner's email: anyone else is refused", async () => {
    const response = await signUp("grace@example.com");

    expect(response.status).toBe(403);
    expect(await (await testEnv.request("/api/setup")).json()).toEqual({ isWorkspaceEmpty: true });
  });

  test("becomes the admin, and its session reaches the API", async () => {
    const response = await signUp("ada@example.com");
    expect(response.status).toBe(200);

    const session = await testEnv.request("/api/auth/get-session", {
      cookie: sessionCookie(response),
    });
    const body: unknown = await session.json();
    expect(body).toMatchObject({ user: { email: "ada@example.com", role: "admin" } });
  });

  test("closes sign-up: the next person needs an invitation", async () => {
    const response = await signUp("grace@example.com");

    expect(response.status).toBe(403);
    expect(await (await testEnv.request("/api/setup")).json()).toEqual({ isWorkspaceEmpty: false });
  });
});

describe("the API", () => {
  test("answers a health check", async () => {
    const response = await testEnv.request("/api/health");

    expect(await response.json()).toEqual({ status: "ok" });
  });

  test("answers an unknown endpoint with the error shape", async () => {
    const response = await testEnv.request("/api/nothing-here");

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: { code: 404, message: "No such endpoint." } });
  });

  test("sends security headers", async () => {
    const response = await testEnv.request("/api/health");

    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(response.headers.get("x-frame-options")).toBe("SAMEORIGIN");
  });

  test("refuses a wrong password", async () => {
    const response = await testEnv.request("/api/auth/sign-in/email", {
      method: "POST",
      body: JSON.stringify({ email: "ada@example.com", password: "not the password" }),
    });

    expect(response.status).toBe(401);
  });
});
