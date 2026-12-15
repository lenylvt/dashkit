import cloudflareLint from "@cloudflare/oxlint-config";
import { cloudflare } from "@cloudflare/vite-plugin";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import outtrueOpinionated from "outtrue/configs/opinionated.json" with { type: "json" };
import outtrueStrict from "outtrue/configs/strict.json" with { type: "json" };
import { defineConfig, lazyPlugins } from "vite-plus";

import { apiFeatures } from "./vite/api-features";
import { workerParts } from "./vite/worker-parts";

const DESIGN_SYSTEM = "src/web/design-system";

// outtrue ships its presets as JSON, whose values type as plain strings.
const errorFor = (preset: { rules: Record<string, string> }) =>
  Object.fromEntries(Object.keys(preset.rules).map((rule) => [rule, "error" as const]));

export default defineConfig({
  plugins: lazyPlugins(() => [
    // Must come before react(), or route generation fails silently.
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
      routesDirectory: "./src/web/routes",
      generatedRouteTree: "./src/web/route-tree.gen.ts",
    }),
    react(),
    // React Compiler memoizes components, so no useMemo / useCallback by hand.
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
    // Mounts each src/api/features/<name>/routes.ts at /api/<name> (src/api/features.gen.ts).
    apiFeatures(),
    // Composes src/api/worker/*.ts into the Worker's handlers and exports src/api/classes/*.ts.
    workerParts(),
    // The Workers runtime (cloudflare.config.ts) is for dev and build; Vitest calls the Hono app directly (app.request).
    ...(process.env.VITEST ? [] : [cloudflare()]),
  ]),
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  build: {
    rolldownOptions: {
      output: {
        // One chunk per library family: each stays under the 500 kB warning and is cached apart,
        // so an app update does not re-download React or Base UI.
        codeSplitting: {
          groups: [
            { name: "react", test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
            { name: "tanstack", test: /node_modules[\\/]@tanstack[\\/]/ },
            { name: "base-ui", test: /node_modules[\\/]@(base-ui|floating-ui)[\\/]/ },
            {
              name: "motion",
              test: /node_modules[\\/](motion|motion-dom|motion-utils|framer-motion)[\\/]/,
            },
            { name: "zod", test: /node_modules[\\/]zod[\\/]/ },
          ],
        },
      },
    },
  },
  fmt: {
    ignorePatterns: [
      "dist/**",
      // Skills are third-party guides with their own style.
      ".claude/**",
      ".cloudflare/**",
      "src/web/route-tree.gen.ts",
      "src/api/*.gen.ts",
      "src/web/features/site/site-catalog.gen.json",
    ],
    sortPackageJson: true,
  },
  lint: {
    // Base: Cloudflare's preset (type safety, promises, type-only imports) + outtrue strict and
    // opinionated (accessibility, typography, motion, design system). Our rules come last and win.
    ...cloudflareLint,
    jsPlugins: [
      ...(cloudflareLint.jsPlugins ?? []),
      { name: "vite-plus", specifier: "vite-plus/oxlint-plugin" },
      { name: "outtrue", specifier: "outtrue" },
    ],
    options: { ...cloudflareLint.options, typeAware: true, typeCheck: true },
    settings: {
      outtrue: {
        primitives: `${DESIGN_SYSTEM}/primitives`,
        theme: ["src/web/app/styles.css"],
      },
    },
    ignorePatterns: [
      ...(cloudflareLint.ignorePatterns ?? []),
      "dist/**",
      ".claude/**",
      ".cloudflare/**",
      "src/web/route-tree.gen.ts",
      "src/api/*.gen.ts",
      "src/web/features/site/site-catalog.gen.json",
    ],
    rules: {
      ...cloudflareLint.rules,
      ...errorFor(outtrueStrict),
      ...errorFor(outtrueOpinionated),
      // We comment the why.
      "outtrue/no-comments": "off",
      // From outtrue's "all" preset: the design system's own guardrails.
      "outtrue/semantic-tokens-only": "error",
      "outtrue/no-theme-overrides": "error",
      "outtrue/no-inline-style": "error",
      "outtrue/no-boolean-variants": "error",
      "outtrue/complete-composition": "error",
      "outtrue/no-deprecated": "error",
      "outtrue/index-in-sync": ["error", { index: `${DESIGN_SYSTEM}/INDEX.md` }],
      "outtrue/known-tokens": ["error", { defaults: false }],
      "outtrue/one-way-imports": [
        "error",
        {
          layers: [
            `${DESIGN_SYSTEM}/foundations`,
            `${DESIGN_SYSTEM}/primitives`,
            `${DESIGN_SYSTEM}/molecules`,
            // DashKit: the navigation, commands and data plumbing every page shares.
            "src/web/dashkit",
            "src/web/features",
            "src/web/routes",
          ],
        },
      ],
      "outtrue/wrapped-libraries": [
        "error",
        { libraries: ["@base-ui/react", "lucide-react", "lucide-extended-react", "motion"] },
      ],
      "outtrue/spring-tokens": ["error", { tokens: "@/web/design-system/foundations/springs" }],
      "vite-plus/prefer-vite-plus-imports": "error",
      "react/rules-of-hooks": "error",
      "react/only-export-components": ["warn", { allowConstantExport: true }],
      "max-lines": ["warn", { max: 300, skipBlankLines: true, skipComments: true }],
      "unicorn/filename-case": ["error", { case: "kebabCase" }],
      "import/no-cycle": "error",
      "typescript/no-explicit-any": "error",
      "typescript/no-non-null-assertion": "error",
      "typescript/consistent-type-assertions": ["error", { assertionStyle: "never" }],
      "no-console": ["warn", { allow: ["warn", "error"] }],
    },
    overrides: [
      ...(cloudflareLint.overrides ?? []),
      // Composable primitives export their parts as one object (Card.Root, Card.Panel).
      // The design system is where the wrapped libraries (Base UI, Motion, icons) may be imported.
      {
        files: [`${DESIGN_SYSTEM}/**`],
        rules: { "react/only-export-components": "off", "outtrue/wrapped-libraries": "off" },
      },
      // Charts are vendored from bklit-ui (MIT, see charts/LICENSE) and kept close to upstream so its
      // fixes can be merged: their d3 and SVG code narrows with casts and loose equality, which tsc
      // strict still checks. Its hand-memoized effects (a mount flag before a portal, a camera reset on resize)
      // trip the React Compiler's checks, so the compiler skips those components rather than us rewriting them.
      // The design-system rules stay on, so their look is ours.
      {
        files: [`${DESIGN_SYSTEM}/charts/**`],
        rules: {
          "react/set-state-in-effect": "off",
          "react/immutability": "off",
          "react/preserve-manual-memoization": "off",
          "typescript/consistent-type-assertions": "off",
          "typescript/no-unsafe-type-assertion": "off",
          "typescript/no-unsafe-return": "off",
          "typescript/no-unsafe-assignment": "off",
          "typescript/no-unsafe-argument": "off",
          "typescript/no-unnecessary-type-assertion": "off",
          "typescript/unbound-method": "off",
          "typescript/array-type": "off",
          "quality/no-unsafe-dictionary-type": "off",
          "quality/no-unknown-returns": "off",
          "quality/no-chained-type-assertions": "off",
          "quality/no-array-filter-map": "off",
          "quality/no-reflect-get": "off",
          "quality/no-conditional-empty-object-spread": "off",
          eqeqeq: "off",
          "react/refs": "off",
          "react-hooks/exhaustive-deps": "off",
          "@nkzw/no-instanceof": "off",
          "@nkzw/require-use-effect-arguments": "off",
          "unicorn/consistent-function-scoping": "off",
          "no-useless-assignment": "off",
          "max-lines": "off",
        },
      },
      // cf infers the Worker's types from a namespace import of its module (with { type: "cf-worker" }).
      { files: ["cloudflare.config.ts"], rules: { "import/no-namespace": "off" } },
      // The app entry wires the providers the design system wraps (motion, Base UI).
      { files: ["src/web/app/**"], rules: { "outtrue/wrapped-libraries": "off" } },
      // TanStack Router files carry the URL in their name (__root.tsx, invoices.$invoiceId.tsx)
      // and export both Route and its component; autoCodeSplitting keeps fast refresh working.
      {
        files: ["src/web/routes/**"],
        rules: {
          "unicorn/filename-case": "off",
          "react/only-export-components": "off",
          // Router control flow throws redirect() and notFound(), which are not Error objects.
          "typescript/only-throw-error": "off",
        },
      },
    ],
  },
  test: {
    // A new project has no tests yet; a missing test file must not fail `vp test`.
    passWithNoTests: true,
  },
  staged: { "*": "vp check --fix" },
});
