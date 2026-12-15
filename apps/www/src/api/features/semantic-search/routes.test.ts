import { afterAll, beforeAll, expect, test } from "vite-plus/test";

import { signIn } from "../../lib/sign-in.test-utils";
import { createTestEnv } from "../../lib/test-env.test-utils";

// Vectorize and Workers AI run only on Cloudflare: these tests cover what the Worker decides
// before it calls them.
let testEnv: Awaited<ReturnType<typeof createTestEnv>>;
let cookie: string;

beforeAll(async () => {
  testEnv = await createTestEnv();
  cookie = await signIn(testEnv, "ada@example.com");
});

afterAll(async () => {
  await testEnv.dispose();
});

test("refuses a visitor who is not signed in", async () => {
  expect((await testEnv.request("/api/semantic-search?q=invoices")).status).toBe(401);
});

test("refuses a query too short to mean anything or a limit out of range", async () => {
  expect((await testEnv.request("/api/semantic-search?q=a", { cookie })).status).toBe(400);
  expect(
    (await testEnv.request("/api/semantic-search?q=invoices&limit=500", { cookie })).status,
  ).toBe(400);
});
