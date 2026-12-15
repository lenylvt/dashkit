import { cloudflare } from "@cloudflare/vite-plugin";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig, lazyPlugins } from "vite-plus";

import kit from "../../packages/kit/vite.config";

const KIT = "../../packages/kit";
const GENERATED = [
  "dist/**",
  ".cloudflare/**",
  "src/route-tree.gen.ts",
  "src/features/site/site-catalog.gen.json",
];

// The kit's rules that read its own folders (its design-system index, its layers) stay in the kit:
// this site only assembles its components.
const {
  "outtrue/index-in-sync": _index,
  "outtrue/one-way-imports": _layers,
  ...kitRules
} = kit.lint?.rules ?? {};

export default defineConfig({
  plugins: lazyPlugins(() => [
    // Must come before react(), or route generation fails silently.
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
      routesDirectory: "./src/routes",
      generatedRouteTree: "./src/route-tree.gen.ts",
    }),
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
    ...(process.env.VITEST ? [] : [cloudflare()]),
  ]),
  resolve: {
    alias: {
      // The kit is imported exactly as a project imports its own code, so every example reads the same.
      "@": fileURLToPath(new URL(`${KIT}/src`, import.meta.url)),
      "~": fileURLToPath(new URL("./src", import.meta.url)),
    },
    dedupe: ["react", "react-dom", "@tanstack/react-router", "@tanstack/react-query"],
  },
  build: kit.build,
  fmt: { ignorePatterns: GENERATED, sortPackageJson: true },
  lint: {
    ...kit.lint,
    settings: {
      outtrue: {
        primitives: `${KIT}/src/web/design-system/primitives`,
        theme: [`${KIT}/src/web/app/styles.css`],
      },
    },
    ignorePatterns: [...(kit.lint?.ignorePatterns ?? []), ...GENERATED],
    rules: kitRules,
    overrides: [
      ...(kit.lint?.overrides ?? []).filter(
        ({ files }) => !files.some((glob) => glob.startsWith("src/")),
      ),
      // TanStack Router files carry the URL in their name and export both Route and its component.
      {
        files: ["src/routes/**"],
        rules: { "unicorn/filename-case": "off", "react/only-export-components": "off" },
      },
      // The entry wires the providers the design system wraps.
      { files: ["src/main.tsx"], rules: { "outtrue/wrapped-libraries": "off" } },
    ],
  },
  test: { passWithNoTests: true },
  staged: { "*": "vp check --fix" },
});
