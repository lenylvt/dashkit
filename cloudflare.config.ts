import { defineConfig } from "cf/config";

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
    assets: {
      notFoundHandling: "single-page-application",
      // Only /api reaches the Worker; every other path is the React app.
      runWorkerFirst: ["/api/*"],
    },
  },
});
