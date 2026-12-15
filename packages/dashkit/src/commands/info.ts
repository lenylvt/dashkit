import type { Registry } from "../../registry/schema";
import { report } from "../report";
import { findItem, resolveItems } from "../resolve-items";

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
