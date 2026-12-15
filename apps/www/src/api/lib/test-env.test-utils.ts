import { drizzle } from "drizzle-orm/d1";
import { migrate } from "drizzle-orm/d1/migrator";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";

import app from "../index";

/**
 * Bindings a feature's tests add, named as in cloudflare.config.ts: `{ r2Buckets: ["FILES"] }`.
 * `script` replaces the empty Worker with one that exports the classes `durableObjects` name.
 */
type ExtraBindings = {
  r2Buckets?: Array<string>;
  kvNamespaces?: Array<string>;
  queueProducers?: Record<string, string>;
  durableObjects?: Record<string, string>;
  workflows?: Record<string, { name: string; className: string }>;
  script?: string;
};

/**
 * A real D1 database and rate limiter, run by workerd, with the migrations applied: tests call the
 * Hono app with them, so every query is the one production runs. Dispose it after the file.
 */
export async function createTestEnv(extra: ExtraBindings = {}) {
  // The v4 option names map one to one onto the Worker's bindings in cloudflare.config.ts.
  const miniflare = new Miniflare(
    convertV4MiniflareOptions({
      modules: true,
      script: "export default { fetch: () => new Response(null, { status: 404 }) };",
      compatibilityDate: "2026-11-01",
      d1Databases: ["DB"],
      ratelimits: { API_RATE_LIMIT: { namespace_id: "1001", simple: { limit: 60, period: 60 } } },
      email: { send_email: [{ name: "EMAIL" }] },
      ...extra,
      bindings: {
        APP_NAME: "DashKit",
        MAIL_FROM: "no-reply@example.com",
        BETTER_AUTH_SECRET: "test-secret-that-is-at-least-32-characters",
        OWNER_EMAIL: "Ada@Example.com",
      },
    }),
  );
  const env = await miniflare.getBindings<Env>();
  await migrate(drizzle(env.DB), { migrationsFolder: "migrations" });

  /** Calls the API as a browser on the same origin would, with the cookie of a signed-in person. */
  const request = (path: string, init: RequestInit & { cookie?: string } = {}) => {
    const headers = new Headers(init.headers);
    headers.set("origin", "http://localhost");
    if (typeof init.body === "string") {
      headers.set("content-type", "application/json");
    }
    if (init.cookie !== undefined) {
      headers.set("cookie", init.cookie);
    }
    return app.request(path, { ...init, headers }, env);
  };

  return { env, miniflare, request, dispose: () => miniflare.dispose() };
}

/** The session cookie a response sets, to send with the next request. */
export function sessionCookie(response: Response) {
  return response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
}
