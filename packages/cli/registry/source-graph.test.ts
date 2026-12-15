import { expect, test } from "vite-plus/test";

import { importsOf, resolveImport } from "./source-graph";

test("reads imports, re-exports and dynamic imports, not import-looking strings", () => {
  const source = [
    'import { a } from "./a";',
    'import type { B } from "@scope/b/sub";',
    'export { c } from "../c";',
    'const text = `import d from "./d"`;',
    'const lazy = () => import("./e");',
    "const dynamic = (name: string) => import(`./${name}`);",
  ].join("\n");

  expect(importsOf("src/x.ts", source)).toEqual(["./a", "@scope/b/sub", "../c", "./e"]);
});

test("reads CSS @import", () => {
  expect(importsOf("src/app.css", '@import "tailwindcss";\n@import "./tokens.css";')).toEqual([
    "tailwindcss",
    "./tokens.css",
  ]);
});

test("resolves the @/ alias, extensions and package names", () => {
  const files = new Set(["src/web/a.ts", "src/web/b/index.tsx"]);

  expect(resolveImport("src/web/x.ts", "@/web/a", files)).toEqual({
    kind: "file",
    path: "src/web/a.ts",
  });
  expect(resolveImport("src/web/x.ts", "./b", files)).toEqual({
    kind: "file",
    path: "src/web/b/index.tsx",
  });
  expect(resolveImport("src/web/x.ts", "@base-ui/react/menu", files)).toEqual({
    kind: "package",
    name: "@base-ui/react",
  });
  expect(resolveImport("src/web/x.ts", "cloudflare:workers", files)).toEqual({ kind: "runtime" });
  expect(resolveImport("src/web/x.ts", "./missing", files)).toEqual({
    kind: "missing",
    specifier: "./missing",
  });
});
