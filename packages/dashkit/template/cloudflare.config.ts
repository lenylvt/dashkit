import { bindings, defineConfig } from "cf/config";

import * as entrypoint from "./src/api/index.ts" with { type: "cf-worker" };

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
    assets: {
      notFoundHandling: "single-page-application",
      // Only /api reaches the Worker; every other path is the React app.
      runWorkerFirst: ["/api/*"],
    },
  },
});
