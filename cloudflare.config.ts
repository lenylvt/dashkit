import { bindings, defineConfig } from "cf/config";

import * as entrypoint from "./src/api/index.ts" with { type: "cf-worker" };

// The Worker is named exactly after the repository. Every resource a binding points to (D1, KV, R2,
// Queues…) is named "<name>-<purpose>", such as "PROJECT_NAME-db"; bindings stay short ("DB").
export default defineConfig({
  worker: {
    name: "dashkit",
    // Imported, not a path: cf infers the Env type from the module and the bindings below.
    entrypoint,
    compatibilityDate: "2026-11-01",
    compatibilityFlags: ["nodejs_compat"],
    observability: { enabled: true },
    env: {
      // Created on the first deploy under this name; local dev keeps its own copy in .cloudflare/.
      DB: bindings.d1({ name: "dashkit-db" }),
      // Signs sessions: 32+ random bytes (openssl rand -base64 32). Local: .dev.vars.
      BETTER_AUTH_SECRET: bindings.secret(),
      // The email allowed to create the first account, which becomes the admin. Set before the first
      // visit, so nobody who finds the new site first can take it.
      OWNER_EMAIL: bindings.secret(),
      // Writes per person or address: 60 a minute stops a runaway script, not a person.
      API_RATE_LIMIT: bindings.rateLimit({ namespace: "1001", simple: { limit: 60, period: 60 } }),
    },
    assets: {
      notFoundHandling: "single-page-application",
      // Only /api reaches the Worker; every other path is the React app.
      runWorkerFirst: ["/api/*"],
    },
  },
});
