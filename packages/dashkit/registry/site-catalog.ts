import { join } from "node:path";

import type { Registry } from "./schema";

/** Where the site reads what the registry offers: committed, so the site builds on its own. */
export const SITE_CATALOG_PATH = join("src", "web", "features", "site", "site-catalog.gen.json");

/** What the site shows of each listed item: no file contents, only what a reader decides on. */
export function siteCatalogOf(registry: Registry) {
  const items = registry.items
    .filter(({ isHidden, kind }) => !isHidden && kind !== "core")
    .map((item) => ({
      name: item.name,
      kind: item.kind,
      title: item.title,
      description: item.description,
      needs: item.items,
      packages: Object.keys(item.dependencies),
      // Secrets are bindings too; the site lists them apart.
      bindings: item.bindings
        .map(({ name }) => name)
        .filter((name) => !item.env.some((variable) => variable.name === name)),
      secrets: item.env.map(({ name }) => name),
      // Queue consumers and cron schedules, then the classes it exports.
      events: [...item.triggers, ...item.exports].map(({ name }) => name),
      files: item.files.length,
    }));
  return `${JSON.stringify({ items }, null, 2)}\n`;
}
