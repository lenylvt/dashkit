import cloudflareLint from "@cloudflare/oxlint-config";
import outtrueStrict from "outtrue/configs/strict.json" with { type: "json" };
import { defineConfig } from "vite-plus";

// outtrue ships its presets as JSON, whose values type as plain strings.
const errorFor = (preset: { rules: Record<string, string> }) =>
  Object.fromEntries(Object.keys(preset.rules).map((rule) => [rule, "error" as const]));

export default defineConfig({
  fmt: {
    // The template's files are checked where they run: in a project the e2e script creates.
    ignorePatterns: ["dist/**", "template/**"],
    sortPackageJson: true,
  },
  lint: {
    ...cloudflareLint,
    jsPlugins: [
      ...(cloudflareLint.jsPlugins ?? []),
      { name: "vite-plus", specifier: "vite-plus/oxlint-plugin" },
      { name: "outtrue", specifier: "outtrue" },
    ],
    options: { ...cloudflareLint.options, typeAware: true, typeCheck: true },
    ignorePatterns: [...(cloudflareLint.ignorePatterns ?? []), "dist/**", "template/**"],
    rules: {
      ...cloudflareLint.rules,
      ...errorFor(outtrueStrict),
      // We comment the why.
      "outtrue/no-comments": "off",
      "vite-plus/prefer-vite-plus-imports": "error",
      "max-lines": ["warn", { max: 300, skipBlankLines: true, skipComments: true }],
      "unicorn/filename-case": ["error", { case: "kebabCase" }],
      "import/no-cycle": "error",
      "typescript/no-explicit-any": "error",
      "typescript/no-non-null-assertion": "error",
      "typescript/consistent-type-assertions": ["error", { assertionStyle: "never" }],
    },
  },
  // The CLI is one ESM file run by node; zod and @clack/prompts stay dependencies.
  pack: { entry: ["src/cli.ts"], platform: "node", format: "esm", fixedExtension: true },
  test: { include: ["src/**/*.test.ts", "registry/**/*.test.ts"] },
  staged: { "*": "vp check --fix" },
});
