import { afterAll, beforeAll, describe, expect, test } from "vite-plus/test";

import { signIn } from "@/api/lib/sign-in.test-utils";
import { createTestEnv } from "@/api/lib/test-env.test-utils";
import { storedFileSchema } from "@/shared/files";

let testEnv: Awaited<ReturnType<typeof createTestEnv>>;
let ada: string;
let grace: string;

beforeAll(async () => {
  testEnv = await createTestEnv({ r2Buckets: ["FILES"] });
  ada = await signIn(testEnv, "ada@example.com");
  // Ada, the admin, invites Grace, who then signs in with her own link.
  await testEnv.request("/api/auth/admin/create-user", {
    method: "POST",
    cookie: ada,
    body: JSON.stringify({ email: "grace@example.com", name: "Grace Hopper", role: "user" }),
  });
  grace = await signIn(testEnv, "grace@example.com");
});

afterAll(async () => {
  await testEnv.dispose();
});

const PNG = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);

function upload(cookie: string, file: File) {
  const body = new FormData();
  body.set("file", file);
  return testEnv.request("/api/files", { method: "POST", cookie, body });
}

async function uploadPng(cookie: string) {
  const response = await upload(cookie, new File([PNG], "plan é.png", { type: "image/png" }));
  expect(response.status).toBe(201);
  return storedFileSchema.parse(await response.json());
}

describe("files", () => {
  test("need someone signed in", async () => {
    const response = await testEnv.request("/api/files", {
      method: "POST",
      body: new FormData(),
    });

    expect(response.status).toBe(401);
  });

  test("come back byte for byte, with headers that serve them safely", async () => {
    const stored = await uploadPng(ada);

    const response = await testEnv.request(`/api/files/${stored.id}`, { cookie: grace });

    expect(new Uint8Array(await response.arrayBuffer())).toEqual(PNG);
    expect(response.headers.get("content-type")).toBe("image/png");
    expect(response.headers.get("content-disposition")).toBe(
      "inline; filename*=UTF-8''plan%20%C3%A9.png",
    );
  });

  test("refuse a type a browser could run, saying what is allowed", async () => {
    const svg = new File(["<svg onload=alert(1)>"], "logo.svg", { type: "image/svg+xml" });

    const response = await upload(ada, svg);

    expect(response.status).toBe(400);
    expect(JSON.stringify(await response.json())).toContain("Upload an image");
  });

  test("refuse a file over 10 MB", async () => {
    const big = new File([new Uint8Array(10 * 1024 * 1024 + 1)], "big.txt", { type: "text/plain" });

    const response = await upload(ada, big);

    expect(response.status).toBe(400);
  });

  test("are deleted by whoever uploaded them or an admin, nobody else", async () => {
    const adas = await uploadPng(ada);
    const graces = await uploadPng(grace);

    const refused = await testEnv.request(`/api/files/${adas.id}`, {
      method: "DELETE",
      cookie: grace,
    });
    expect(refused.status).toBe(403);

    const own = await testEnv.request(`/api/files/${graces.id}`, {
      method: "DELETE",
      cookie: grace,
    });
    expect(own.status).toBe(204);

    const byAdmin = await testEnv.request(`/api/files/${adas.id}`, {
      method: "DELETE",
      cookie: ada,
    });
    expect(byAdmin.status).toBe(204);

    const gone = await testEnv.request(`/api/files/${adas.id}`, { cookie: ada });
    expect(gone.status).toBe(404);
  });
});
