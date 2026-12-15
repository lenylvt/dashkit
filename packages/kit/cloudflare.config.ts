import { bindings, defineConfig } from "cf/config";

// Written by the build from src/api/index.ts (HTTP), src/api/worker (cron, queues, mail) and
// src/api/classes (Durable Objects, Workflows).
import * as entrypoint from "./src/api/worker.gen.ts" with { type: "cf-worker" };

// The Worker is named exactly after the repository. Every resource a binding points to (D1, KV, R2,
// Queues…) is named "<name>-<purpose>", such as "PROJECT_NAME-db"; bindings stay short ("DB").
export default defineConfig({
  worker: {
    name: "dashkit",
    // Imported, not a path: cf infers the Env type from the module and the bindings below.
    entrypoint,
    compatibilityDate: "2026-11-01",
    compatibilityFlags: ["nodejs_compat"],
    // Workers Logs and traces, kept for the dashboard's search; query strings are redacted since
    // they can carry tokens (sign-in links).
    observability: {
      enabled: true,
      redactQueryString: true,
      logs: { enabled: true, invocationLogs: true },
      traces: { enabled: true },
    },
    // Runs the Worker near its database (D1 lives in one region) rather than near the visitor,
    // when that is faster: one request often makes several queries.
    placement: { mode: "smart" },
    // Every upload gets its own URL, so a pull request can be tried before it ships.
    previewUrls: true,
    env: {
      // The product's name, as emails and passkey prompts show it.
      APP_NAME: bindings.text("DashKit"),
      // Created on the first deploy under this name; local dev keeps its own copy in .cloudflare/.
      DB: bindings.d1({ name: "dashkit-db" }),
      // Signs sessions: 32+ random bytes (openssl rand -base64 32). Local: .dev.vars.
      BETTER_AUTH_SECRET: bindings.secret(),
      // The email allowed to create the first account, which becomes the admin. Set before the first
      // visit, so nobody who finds the new site first can take it.
      OWNER_EMAIL: bindings.secret(),
      // Cloudflare Email Service: sign-in links and other mail. Production needs the sender's domain
      // onboarded (dashboard → Email Service); locally each email is written to a file instead.
      EMAIL: bindings.sendEmail(),
      // The address mail comes from, on a domain onboarded to Email Service.
      MAIL_FROM: bindings.text("no-reply@dashkit.dev"),
      // Values that are costly to load and may be a little stale (src/api/lib/cache.ts).
      CACHE: bindings.kv(),
      // Uploaded files, private to the workspace (src/api/features/files). S3-compatible.
      FILES: bindings.r2({ name: "dashkit-files" }),
      // Writes per person or address: 60 a minute stops a runaway script, not a person.
      API_RATE_LIMIT: bindings.rateLimit({ namespace: "1001", simple: { limit: 60, period: 60 } }),
      // Background jobs (src/api/jobs): enqueue(env.JOBS, "send-mail", …) returns at once.
      JOBS: bindings.queue({ name: "dashkit-jobs" }),
      // Workers AI: models run on Cloudflare's GPUs, also during vp dev (signed in with vpx cf).
      AI: bindings.ai(),
      // AI Gateway in front of every model call: logs, caching, cost. "default" is created on use.
      AI_GATEWAY: bindings.text("default"),
      // Semantic search: create once with vpx cf vectorize create --name dashkit-vectors
      // --index-config-preset @cf/baai/bge-base-en-v1.5. Runs on Cloudflare during vp dev too.
      VECTORS: bindings.vectorize({ name: "dashkit-vectors" }),
      // Product events and request timings (src/api/lib/analytics.ts), queried with SQL.
      EVENTS: bindings.analyticsEngineDataset({ name: "dashkit-events" }),
      // Turnstile's public key (GET /api/turnstile). This one is Cloudflare's test key that always
      // passes: put your widget's key here before going live (dashboard → Turnstile).
      TURNSTILE_SITE_KEY: bindings.text("1x00000000000000000000AA"),
      // The widget's secret, checked by requireTurnstile. Local: Cloudflare's always-pass test secret.
      TURNSTILE_SECRET_KEY: bindings.secret(),
      // Which deploy answers: id, tag and upload time (GET /api/version).
      VERSION: bindings.versionMetadata(),
    },
    // What invokes the Worker besides HTTP: queue consumers, cron schedules, inbound mail.
    triggers: [
      // Runs the jobs (src/api/worker/jobs.ts): 5 tries with a growing delay, then the message waits
      // in the dead letter queue for a look in the dashboard.
      {
        type: "queue",
        name: "dashkit-jobs",
        deadLetterQueue: "dashkit-jobs-failed",
        maxBatchSize: 10,
        maxBatchTimeout: 5,
        maxRetries: 5,
      },
      // Nightly maintenance (src/api/scheduled), in UTC.
      { type: "scheduled", schedule: "0 3 * * *" },
    ],
    // The classes src/api/classes exports: Durable Objects and Workflows.
    exports: {
      // One live-updates room per name (src/api/classes/realtime-room.ts), on SQLite storage.
      RealtimeRoom: { type: "durable-object", storage: "sqlite" },
      // Welcome emails over a day (src/api/classes/welcome-workflow.ts); runs survive deploys.
      WelcomeWorkflow: { type: "workflow", name: "dashkit-welcome" },
    },
    assets: {
      notFoundHandling: "single-page-application",
      // Only /api reaches the Worker; every other path is the React app.
      runWorkerFirst: ["/api/*"],
    },
  },
});
