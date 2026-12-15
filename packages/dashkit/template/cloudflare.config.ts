import { bindings, defineConfig } from "cf/config";

// Written by the build from src/api/index.ts (HTTP), src/api/worker (cron, queues, mail) and
// src/api/classes (Durable Objects, Workflows).
import * as entrypoint from "./src/api/worker.gen.ts" with { type: "cf-worker" };

// The Worker is named exactly after the repository. Every resource a binding points to (D1, KV, R2,
// Queues…) is named "{{name}}-<purpose>", such as "{{name}}-db"; bindings stay short ("DB").
export default defineConfig({
  worker: {
    name: "{{name}}",
    // Imported, not a path: cf infers the Env type from the module and the bindings below.
    entrypoint,
    compatibilityDate: "2026-11-01",
    compatibilityFlags: ["nodejs_compat"],
    observability: { enabled: true },
    env: {
      // The product's name, as emails and passkey prompts show it.
      APP_NAME: bindings.text("{{title}}"),
      // dashkit:bindings:start (written by dashkit add)
      // dashkit:bindings:end
    },
    // What invokes the Worker besides HTTP: queue consumers, cron schedules, inbound mail.
    triggers: [
      // dashkit:triggers:start (written by dashkit add)
      // dashkit:triggers:end
    ],
    // The classes src/api/classes exports: Durable Objects and Workflows.
    exports: {
      // dashkit:exports:start (written by dashkit add)
      // dashkit:exports:end
    },
    assets: {
      notFoundHandling: "single-page-application",
      // Only /api reaches the Worker; every other path is the React app.
      runWorkerFirst: ["/api/*"],
    },
  },
});
