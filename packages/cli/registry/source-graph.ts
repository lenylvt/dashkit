import { execFileSync } from "node:child_process";
import { dirname, join, normalize } from "node:path";

import { parseAst } from "vite-plus";

/**
 * The files of a source tree that git would keep (tracked, or new and not ignored), as paths
 * relative to it. Ignored files (.dev.vars, build output, local state) are never read.
 */
export function listSourceFiles(root: string) {
  const output = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], {
    cwd: root,
    encoding: "utf8",
  });
  return output
    .split("\n")
    .filter((path) => path !== "")
    .toSorted();
}

const CSS_IMPORT = /@import\s+["']([^"']+)["']/g;

/** A static string specifier: `import("x")`, never `import(\`./\${name}\`)`. */
function literalSource(node: object) {
  if (!("source" in node) || typeof node.source !== "object" || node.source === null) {
    return undefined;
  }
  const { source } = node;
  return "value" in source && typeof source.value === "string" ? source.value : undefined;
}

const MODULE_NODES = new Set([
  "ImportDeclaration",
  "ExportNamedDeclaration",
  "ExportAllDeclaration",
  "ImportExpression",
]);

/** Every module a source file names. TypeScript is parsed, so an import written inside a string is not one. */
export function importsOf(path: string, source: string) {
  if (path.endsWith(".css")) {
    return [...source.matchAll(CSS_IMPORT)].flatMap((match) =>
      match[1] === undefined ? [] : [match[1]],
    );
  }
  const specifiers: Array<string> = [];
  const visit = (node: unknown) => {
    if (Array.isArray(node)) {
      node.forEach(visit);
      return;
    }
    if (typeof node !== "object" || node === null) {
      return;
    }
    if ("type" in node && typeof node.type === "string" && MODULE_NODES.has(node.type)) {
      const specifier = literalSource(node);
      if (specifier !== undefined) {
        specifiers.push(specifier);
      }
    }
    Object.values(node).forEach(visit);
  };
  visit(parseAst(source, { lang: path.endsWith(".tsx") ? "tsx" : "ts" }).body);
  return specifiers;
}

const EXTENSIONS = ["", ".ts", ".tsx", ".css", "/index.ts", "/index.tsx"];

/** What a specifier points at: a file of the tree, a package, or a module of the runtime. */
export type Target =
  | { kind: "file"; path: string }
  | { kind: "package"; name: string }
  | { kind: "runtime" }
  | { kind: "missing"; specifier: string };

/** Resolves a specifier written in `from` against the tree's files and its "@/" alias (src/). */
export function resolveImport(from: string, specifier: string, files: ReadonlySet<string>): Target {
  if (/^(node|cloudflare|virtual):/.test(specifier)) {
    return { kind: "runtime" };
  }
  const isLocal = specifier.startsWith(".") || specifier.startsWith("@/");
  if (!isLocal) {
    const parts = specifier.split("/");
    const name = specifier.startsWith("@") ? parts.slice(0, 2).join("/") : (parts[0] ?? specifier);
    return { kind: "package", name };
  }
  const base = specifier.startsWith("@/")
    ? join("src", specifier.slice(2))
    : join(dirname(from), specifier);
  const path = EXTENSIONS.map((extension) => normalize(base + extension)).find((candidate) =>
    files.has(candidate),
  );
  return path === undefined ? { kind: "missing", specifier } : { kind: "file", path };
}
