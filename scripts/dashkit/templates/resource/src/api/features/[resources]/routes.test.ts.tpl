import { afterAll, beforeAll, describe, expect, test } from "vite-plus/test";
import { z } from "zod";

import { createTestEnv, sessionCookie } from "@/api/lib/test-env.test-utils";
import type { «Resource»Input } from "@/shared/«resources»";

const createdSchema = z.object({ id: z.string() });
const pageSchema = z.object({ items: z.array(z.object({ name: z.string() })), total: z.number() });

let testEnv: Awaited<ReturnType<typeof createTestEnv>>;
let cookie: string;

beforeAll(async () => {
  testEnv = await createTestEnv();
  const response = await testEnv.request("/api/auth/sign-up/email", {
    method: "POST",
    body: JSON.stringify({
      name: "Ada",
      email: "ada@example.com",
      password: "correct horse battery",
    }),
  });
  cookie = sessionCookie(response);
});

afterAll(async () => {
  await testEnv.dispose();
});

const send = (path: string, method: string, body?: unknown) =>
  testEnv.request(path, {
    method,
    cookie,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

const «resource»Input = (name: string, extra: Partial<«Resource»Input> = {}): «Resource»Input => ({
  name,
  description: "",
  status: "active",
  budget: null,
  dueDate: null,
  ...extra,
});

async function create«Resource»(name: string, extra: Partial<«Resource»Input> = {}) {
  const response = await send("/api/«resources»", "POST", «resource»Input(name, extra));
  expect(response.status).toBe(201);
  return createdSchema.parse(await response.json()).id;
}

async function listNames(search: string) {
  const response = await send(`/api/«resources»?${search}`, "GET");
  expect(response.status).toBe(200);
  return pageSchema.parse(await response.json()).items.map((item) => item.name);
}

describe("«resources»", () => {
  test("need a signed-in person", async () => {
    const response = await testEnv.request("/api/«resources»");

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({
      error: { code: 401, message: "Sign in to continue." },
    });
  });

  test("refuse a «resource» without a name, saying why", async () => {
    const response = await send("/api/«resources»", "POST", «resource»Input("   "));

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: 400, message: expect.stringContaining("Give the «resource» a name.") },
    });
  });

  test("are created, read, changed and listed", async () => {
    const id = await create«Resource»("Apollo", { budget: 1200.5, dueDate: "2027-03-01" });

    const read = await send(`/api/«resources»/${id}`, "GET");
    expect(await read.json()).toMatchObject({
      name: "Apollo",
      budget: 1200.5,
      dueDate: "2027-03-01",
    });

    const patched = await send(`/api/«resources»/${id}`, "PATCH", { status: "paused" });
    expect(await patched.json()).toMatchObject({ name: "Apollo", status: "paused" });

    expect(await listNames("query=apol")).toEqual(["Apollo"]);
  });

  test("sort by name as people read it, and page without repeating a row", async () => {
    await create«Resource»("borealis");
    await create«Resource»("Cassini");

    expect(await listNames("sort=name&direction=ascending")).toEqual([
      "Apollo",
      "borealis",
      "Cassini",
    ]);
    expect(await listNames("sort=name&direction=ascending&pageSize=2&page=2")).toEqual(["Cassini"]);
    expect(await listNames("status=paused")).toEqual(["Apollo"]);
  });

  test("search treats % and _ as plain characters", async () => {
    await create«Resource»("100% done");

    expect(await listNames("query=%25")).toEqual(["100% done"]);
    expect(await listNames("query=_")).toEqual([]);
  });

  test("come back after a delete, through restore", async () => {
    const id = await create«Resource»("Dawn");

    expect((await send(`/api/«resources»/${id}`, "DELETE")).status).toBe(204);
    expect((await send(`/api/«resources»/${id}`, "GET")).status).toBe(404);
    expect(await listNames("query=dawn")).toEqual([]);

    const restored = await send(`/api/«resources»/${id}/restore`, "POST");
    expect(await restored.json()).toMatchObject({ id, name: "Dawn" });
    expect(await listNames("query=dawn")).toEqual(["Dawn"]);
  });

  test("add up by status, leaving deleted ones out", async () => {
    const response = await send("/api/«resources»/summary", "GET");

    // Apollo (paused, 1200.5), borealis, Cassini, 100% done (active), Dawn (active, restored).
    expect(await response.json()).toEqual({ active: 4, paused: 1, done: 0, totalBudget: 1200.5 });
  });

  test("answer 404 for a «resource» that doesn't exist", async () => {
    const response = await send("/api/«resources»/missing", "PATCH", { name: "Ghost" });

    expect(response.status).toBe(404);
  });
});
