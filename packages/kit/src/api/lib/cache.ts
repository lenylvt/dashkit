import type { z } from "zod";

// KV keeps a key at least a minute; a shorter time is refused.
const MIN_TTL_SECONDS = 60;

type CachedOptions<Schema extends z.ZodType> = {
  /** Checks what KV returns: an entry written by older code, in another shape, counts as a miss. */
  schema: Schema;
  /** How long a value may be served before it is loaded again (at least 60). */
  ttlSeconds: number;
  /** Loads the value on a miss, from D1 or another service. */
  load: () => Promise<z.output<Schema>>;
};

/**
 * A value from the CACHE namespace (KV), loaded and stored on a miss. For reads that are costly
 * and may be a little stale: a summary, a third-party answer. KV is eventually consistent: after a
 * change, call `forget` so the next read loads the truth.
 */
export async function cached<Schema extends z.ZodType>(
  kv: KVNamespace,
  key: string,
  { schema, ttlSeconds, load }: CachedOptions<Schema>,
) {
  const stored = schema.safeParse(await kv.get(key, "json"));
  if (stored.success) {
    return stored.data;
  }
  const fresh = await load();
  await kv.put(key, JSON.stringify(fresh), {
    expirationTtl: Math.max(MIN_TTL_SECONDS, ttlSeconds),
  });
  return fresh;
}

/** Drops a cached value, so the next `cached` call loads it again. */
export function forget(kv: KVNamespace, key: string) {
  return kv.delete(key);
}
