import type { Registry, RegistryItem } from "../registry/schema";

/** An item by name, or an error that lists the closest names. */
export function findItem(registry: Registry, name: string) {
  const item = registry.items.find((candidate) => candidate.name === name);
  if (item === undefined) {
    const close = registry.items
      .filter(
        (candidate) =>
          !candidate.isHidden &&
          (candidate.name.startsWith(name.slice(0, 2)) || candidate.name.includes(name)),
      )
      .map((candidate) => candidate.name);
    const hint = close.length > 0 ? ` Did you mean ${close.slice(0, 3).join(", ")}?` : "";
    throw new Error(`No item is named "${name}".${hint} See every one with: dashkit list`);
  }
  return item;
}

/**
 * The items to install for `names`, with everything they need, each after what it needs, without
 * what the project already has. The core comes first in a new project.
 */
export function resolveItems(
  registry: Registry,
  names: ReadonlyArray<string>,
  installed: ReadonlyArray<string>,
) {
  const have = new Set(installed);
  const ordered: Array<RegistryItem> = [];
  const visiting = new Set<string>();
  const visit = (name: string) => {
    if (have.has(name) || visiting.has(name)) {
      return;
    }
    visiting.add(name);
    const item = findItem(registry, name);
    for (const needed of item.items) {
      visit(needed);
    }
    have.add(name);
    ordered.push(item);
  };
  names.forEach(visit);
  return ordered;
}
