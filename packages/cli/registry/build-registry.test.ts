import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, test } from "vite-plus/test";

import { buildRegistry } from "./build-registry";
import { REGISTRY_SOURCES } from "./registry-sources";
import { registrySchema } from "./schema";
import { SITE_CATALOG_PATH, siteCatalogOf } from "./site-catalog";
import type { Registry } from "./schema";

let registry: Registry;
const item = (name: string) => {
  const found = registry.items.find((candidate) => candidate.name === name);
  if (found === undefined) {
    throw new Error(`No item named ${name}`);
  }
  return found;
};

beforeAll(() => {
  // Throws, listing every problem, when the kit does not split into items cleanly.
  registry = registrySchema.parse(buildRegistry(REGISTRY_SOURCES));
});

describe("the registry built from the kit", () => {
  test("gives every file to one item, apart from what an add-on replaces", () => {
    const replaced = new Set(registry.items.flatMap((candidate) => candidate.replaces));
    const seen = new Map<string, string>();
    for (const candidate of registry.items.filter(({ kind }) => kind !== "generator")) {
      for (const { path } of candidate.files) {
        if (!replaced.has(path)) {
          expect(seen.get(path), path).toBeUndefined();
        }
        seen.set(path, candidate.name);
      }
    }
  });

  test("only names items that exist", () => {
    const names = new Set(registry.items.map(({ name }) => name));
    for (const candidate of registry.items) {
      for (const needed of candidate.items) {
        expect(names.has(needed), `${candidate.name} needs ${needed}`).toBe(true);
      }
    }
  });

  test("ships no site code, no secret and no generated file", () => {
    const paths = registry.items.flatMap(({ files }) => files.map(({ path }) => path));

    expect(
      paths.filter((path) => /features\/(site|gallery)\/|\.gen\.ts$|\.dev\.vars$/.test(path)),
    ).toEqual([]);
  });

  test("brings a package only with the items that use it", () => {
    expect(Object.keys(item("core").dependencies)).not.toContain("@tanstack/react-virtual");
    expect(Object.keys(item("core").dependencies)).not.toContain("@tanstack/react-form");
    expect(Object.keys(item("virtual-rows").dependencies)).toContain("@tanstack/react-virtual");
    expect(item("data-table").items).toContain("virtual-rows");
    expect(Object.keys(item("forms").dependencies)).toContain("@tanstack/react-form");
  });

  test("wires accounts to the database, mail and rate limits", () => {
    expect(item("auth").items).toEqual(expect.arrayContaining(["db", "mail", "rate-limit"]));
    expect(item("auth").bindings.map(({ name }) => name)).toEqual([
      "BETTER_AUTH_SECRET",
      "OWNER_EMAIL",
    ]);
    expect(item("storage").bindings[0]?.code).toBe('bindings.r2({ name: "{{name}}-files" })');
  });

  test("describes every listed item from INDEX.md or its manifest", () => {
    const undescribed = registry.items.filter(
      ({ isHidden, description }) => !isHidden && description === "",
    );

    expect(undescribed.map(({ name }) => name)).toEqual([]);
  });

  test("points every INDEX.md entry at a file the registry has, never a folder", () => {
    const files = new Set(
      registry.items.flatMap(({ files: itemFiles }) => itemFiles.map(({ path }) => path)),
    );
    const unresolved = [
      ...registry.designSystemIndex.matchAll(/`@\/(web\/design-system\/[^`]+)`/g),
    ].flatMap(([, module = ""]) =>
      ["", ".ts", ".tsx", ".css"].some((extension) => files.has(`src/${module}${extension}`))
        ? []
        : [module],
    );

    expect(unresolved).toEqual([]);
  });

  test("turns the projects resource into a template with placeholders", () => {
    const paths = item("resource").files.map(({ path }) => path);

    expect(paths).toContain("src/shared/[resources].ts");
    expect(item("resource").files.every(({ content }) => !/project/i.test(content))).toBe(true);
  });

  test("matches the catalog the site shows (vp run registry writes it)", () => {
    const committed = readFileSync(join(REGISTRY_SOURCES.site, SITE_CATALOG_PATH), "utf8");

    expect(committed).toBe(siteCatalogOf(registry));
  });
});
