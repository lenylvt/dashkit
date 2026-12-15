import { Miniflare, convertV4MiniflareOptions } from "miniflare";
import { afterAll, beforeAll, expect, test } from "vite-plus/test";
import { z } from "zod";

import { cached, forget } from "./cache";

let miniflare: Miniflare;
let kv: KVNamespace;

beforeAll(async () => {
  // A real KV namespace, run by workerd.
  miniflare = new Miniflare(
    convertV4MiniflareOptions({
      modules: true,
      script: "export default { fetch: () => new Response(null, { status: 404 }) };",
      compatibilityDate: "2026-11-01",
      kvNamespaces: ["CACHE"],
    }),
  );
  ({ CACHE: kv } = await miniflare.getBindings<{ CACHE: KVNamespace }>());
});

afterAll(async () => {
  await miniflare.dispose();
});

const totalSchema = z.object({ total: z.number() });

test("loads on a miss, then serves the stored value without loading", async () => {
  let loads = 0;
  const load = async () => {
    loads += 1;
    return { total: 42 };
  };

  expect(await cached(kv, "total", { schema: totalSchema, ttlSeconds: 60, load })).toEqual({
    total: 42,
  });
  expect(await cached(kv, "total", { schema: totalSchema, ttlSeconds: 60, load })).toEqual({
    total: 42,
  });
  expect(loads).toBe(1);
});

test("treats a value in an old shape as a miss", async () => {
  await kv.put("shape", JSON.stringify({ count: 1 }));

  const value = await cached(kv, "shape", {
    schema: totalSchema,
    ttlSeconds: 60,
    load: async () => ({ total: 7 }),
  });

  expect(value).toEqual({ total: 7 });
});

test("loads again after forget", async () => {
  await cached(kv, "fresh", {
    schema: totalSchema,
    ttlSeconds: 60,
    load: async () => ({ total: 1 }),
  });
  await forget(kv, "fresh");

  const value = await cached(kv, "fresh", {
    schema: totalSchema,
    ttlSeconds: 60,
    load: async () => ({ total: 2 }),
  });

  expect(value).toEqual({ total: 2 });
});
