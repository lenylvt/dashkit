import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { registrySchema } from "../registry/schema";

// Next to the bundled CLI (dist/cli.mjs), or in dist/ when run from source in the DashKit repo.
const BUNDLED = [
  new URL("./registry.json", import.meta.url),
  new URL("../dist/registry.json", import.meta.url),
]
  .map((url) => fileURLToPath(url))
  .find((path) => existsSync(path));

/**
 * The bundled registry, or another one by path or https URL: a company's own items, built the same
 * way from its own site. Checked against the schema either way.
 */
export async function loadRegistry(source?: string) {
  if (source !== undefined && /^https?:\/\//.test(source)) {
    const response = await fetch(source);
    if (!response.ok) {
      throw new Error(`The registry at ${source} answered ${response.status}.`);
    }
    return registrySchema.parse(await response.json());
  }
  const path = source ?? BUNDLED;
  if (path === undefined || !existsSync(path)) {
    throw new Error(
      `No registry at ${path ?? "dist/registry.json"}. In the DashKit repo, build it with vp run registry.`,
    );
  }
  const text = await readFile(path, "utf8");
  return registrySchema.parse(JSON.parse(text));
}
