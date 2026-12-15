import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { buildRegistry } from "./build-registry";
import { REGISTRY_SOURCES } from "./registry-sources";

const registry = buildRegistry(REGISTRY_SOURCES);
const out = fileURLToPath(new URL("../dist/registry.json", import.meta.url));
mkdirSync(fileURLToPath(new URL("../dist", import.meta.url)), { recursive: true });
writeFileSync(out, JSON.stringify(registry));

const listed = registry.items.filter((item) => !item.isHidden);
process.stdout.write(
  `Wrote ${registry.items.length} items (${listed.length} listed) to dist/registry.json\n`,
);
