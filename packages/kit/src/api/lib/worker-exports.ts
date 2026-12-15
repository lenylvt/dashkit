function hasExports(ctx: unknown): ctx is { exports: Cloudflare.Exports } {
  return typeof ctx === "object" && ctx !== null && "exports" in ctx;
}

/**
 * The Worker's own exports (ctx.exports), typed from cloudflare.config.ts: a Durable Object or
 * Workflow of src/api/classes is `workerExports(c.executionCtx).<Class>`. Hono types the
 * context's exports as any, so they are read here once.
 */
export function workerExports(ctx: unknown) {
  if (!hasExports(ctx)) {
    throw new Error(
      "The runtime gave no ctx.exports: is the compatibility date 2025-11-17 or later?",
    );
  }
  return ctx.exports;
}
