import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { buildRegistry } from "./build-registry";
import { REGISTRY_SOURCES } from "./registry-sources";
import { SITE_CATALOG_PATH, siteCatalogOf } from "./site-catalog";

const registry = buildRegistry(REGISTRY_SOURCES);
mkdirSync(fileURLToPath(new URL("../dist", import.meta.url)), { recursive: true });
writeFileSync(
  fileURLToPath(new URL("../dist/registry.json", import.meta.url)),
  JSON.stringify(registry),
);
writeFileSync(join(REGISTRY_SOURCES.site, SITE_CATALOG_PATH), siteCatalogOf(registry));

const listed = registry.items.filter((item) => !item.isHidden);
process.stdout.write(
  `Wrote ${registry.items.length} items (${listed.length} listed) to dist/registry.json and the site's catalog\n`,
);
