import { defineConfig } from "vite-plus";

// The workspace root has no app: each package keeps its own lint, format and test config, so the
// pre-commit check runs inside the package that owns each staged file.
export default defineConfig({
  staged: {
    "apps/www/**": "vp -C apps/www check --fix",
    "packages/kit/**": "vp -C packages/kit check --fix",
    "packages/cli/**": "vp -C packages/cli check --fix",
  },
});
