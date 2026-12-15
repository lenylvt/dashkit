import { defineConfig } from "cf/config";

// The documentation site is static: no Worker code, only the built files, served by Cloudflare's
// asset layer. Nothing here can read data or spend money, so it needs no bindings or secrets.
export default defineConfig({
  worker: {
    name: "dashkit",
    compatibilityDate: "2026-11-01",
    observability: { enabled: true },
    // Every pull request gets its own preview URL to review the site before it ships.
    previewUrls: true,
    assets: { notFoundHandling: "single-page-application" },
  },
});
