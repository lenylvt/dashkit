import { dirname, join, normalize } from "node:path";

import type { Registry, RegistryItem } from "../../registry/schema";
import { report } from "../report";
import { findItem, resolveItems } from "../resolve-items";

const IMPORT = /from\s+"([^"]+)"/g;
const EXTENSIONS = [".ts", ".tsx", ".css", "/index.ts"];

/**
 * The core files an item imports: always in a project, so not "Also installs", but what it needs
 * to work if you copy it elsewhere (Card, Reveal, the providers they read).
 */
function coreImports(registry: Registry, item: RegistryItem) {
  const coreFiles = new Set(findItem(registry, "core").files.map(({ path }) => path));
  const used = new Set<string>();
  for (const file of item.files) {
    for (const [, specifier = ""] of file.content.matchAll(IMPORT)) {
      const base = specifier.startsWith("@/")
        ? join("src", specifier.slice(2))
        : specifier.startsWith(".")
          ? normalize(join(dirname(file.path), specifier))
          : undefined;
      const match =
        base === undefined
          ? undefined
          : EXTENSIONS.map((extension) => base + extension).find((path) => coreFiles.has(path));
      if (match !== undefined) {
        used.add(match.replace(/^src\/web\/design-system\//, ""));
      }
    }
  }
  return [...used].toSorted();
}

/** One item: what it is, what it brings and what it needs. */
export function describeItem(registry: Registry, name: string) {
  const item = findItem(registry, name);
  const brings = resolveItems(registry, [name], ["core"]).filter((needed) => needed.name !== name);
  const packages = Object.keys({ ...item.dependencies, ...item.devDependencies });
  report(`${item.title} (${item.name}, ${item.kind})\n\n${item.description}\n`);
  report(`Files:\n${item.files.map(({ path }) => `  ${path}`).join("\n")}`);
  if (brings.length > 0) {
    report(`Also installs: ${brings.map((needed) => needed.name).join(", ")}`);
  }
  const fromCore = item.kind === "core" ? [] : coreImports(registry, item);
  if (fromCore.length > 0) {
    report(`Uses from the core (in every project): ${fromCore.join(", ")}`);
  }
  if (packages.length > 0) {
    report(`Packages: ${packages.join(", ")}`);
  }
  if (item.bindings.length > 0) {
    report(`Cloudflare bindings: ${item.bindings.map((binding) => binding.name).join(", ")}`);
  }
  if (item.env.length > 0) {
    report(`Secrets: ${item.env.map((variable) => variable.name).join(", ")}`);
  }
  if (item.notes !== "") {
    report(`\n${item.notes}`);
  }
}
