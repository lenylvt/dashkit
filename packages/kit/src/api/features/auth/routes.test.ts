import { afterAll, beforeAll, describe, expect, test } from "vite-plus/test";

import {
  latestLinkToken,
  openSignInLink,
  requestSignInLink,
  signIn,
} from "@/api/lib/sign-in.test-utils";
import { createTestEnv } from "@/api/lib/test-env.test-utils";

let testEnv: Awaited<ReturnType<typeof createTestEnv>>;

// A fresh workspace per group: sign-in links are limited to 5 a minute per address, as in
// production, and each group asks for several.
function withFreshWorkspace() {
  beforeAll(async () => {
    testEnv = await createTestEnv();
  });
  afterAll(async () => {
    await testEnv.dispose();
  });
}

const isWorkspaceEmpty = async () => {
  const body: unknown = await (await testEnv.request("/api/setup")).json();
  return body;
};

async function linkFor(email: string) {
  const response = await requestSignInLink(testEnv, email);
  expect(response.status).toBe(200);
  const token = await latestLinkToken(testEnv, email);
  if (token === undefined) {
    throw new Error(`No link for ${email}`);
  }
  return token;
}

describe("the first account", () => {
  withFreshWorkspace();

  test("is offered while the workspace is empty", async () => {
    expect(await isWorkspaceEmpty()).toEqual({ isWorkspaceEmpty: true });
  });

  test("belongs to the owner's email: anyone else's link creates nothing", async () => {
    const response = await openSignInLink(testEnv, await linkFor("grace@example.com"));

    expect(response.headers.get("location")).toContain("error=");
    expect(response.headers.getSetCookie()).toEqual([]);
    expect(await isWorkspaceEmpty()).toEqual({ isWorkspaceEmpty: true });
  });

  test("becomes the admin through the owner's link, and its session reaches the API", async () => {
    const cookie = await signIn(testEnv, "ada@example.com");

    const session = await testEnv.request("/api/auth/get-session", { cookie });
    const body: unknown = await session.json();
    expect(body).toMatchObject({ user: { email: "ada@example.com", role: "admin" } });
    expect(await isWorkspaceEmpty()).toEqual({ isWorkspaceEmpty: false });
  });

  test("closes the door: someone without an invitation still gets in nowhere", async () => {
    const response = await openSignInLink(testEnv, await linkFor("grace@example.com"));

    expect(response.headers.get("location")).toContain("error=");
    expect(response.headers.getSetCookie()).toEqual([]);
  });
});

describe("sign-in links", () => {
  withFreshWorkspace();

  beforeAll(async () => {
    await signIn(testEnv, "ada@example.com");
  });

  test("answer the same whether the email has an account or not", async () => {
    const known = await requestSignInLink(testEnv, "ada@example.com");
    const unknown = await requestSignInLink(testEnv, "nobody@example.com");

    expect([known.status, await known.json()]).toEqual([unknown.status, await unknown.json()]);
  });

  test("work once", async () => {
    const token = await linkFor("ada@example.com");
    expect((await openSignInLink(testEnv, token)).headers.getSetCookie()).not.toEqual([]);

    const again = await openSignInLink(testEnv, token);
    expect(again.headers.get("location")).toContain("error=");
  });

  test("are the only way in: passwords are off", async () => {
    const response = await testEnv.request("/api/auth/sign-in/email", {
      method: "POST",
      body: JSON.stringify({ email: "ada@example.com", password: "correct horse battery" }),
    });

    expect(response.ok).toBe(false);
  });
});
