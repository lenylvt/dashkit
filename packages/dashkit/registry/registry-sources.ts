import { fileURLToPath } from "node:url";

/** The repo's own sources: the site, the new-project template and the workspace's git hooks. */
export const REGISTRY_SOURCES = {
  workspace: fileURLToPath(new URL("../../../pnpm-workspace.yaml", import.meta.url)),
  www: fileURLToPath(new URL("../../../apps/www", import.meta.url)),
  template: fileURLToPath(new URL("../template", import.meta.url)),
  gitHooks: fileURLToPath(new URL("../../../.vite-hooks", import.meta.url)),
};
