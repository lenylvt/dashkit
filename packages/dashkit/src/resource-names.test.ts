import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, test } from "vite-plus/test";

import { buildRegistry } from "../registry/build-registry";
import { REGISTRY_SOURCES } from "../registry/registry-sources";
import { parseResourceNames, pickHotkey, renderResource } from "./resource-names";

// The templates are the projects resource with its names taken out. Rendered for "project", they
// must give back the projects files exactly, so the generator always writes the reference as it is.
// The registry build makes them from apps/www, so this checks the names come back out cleanly.
describe("the resource templates", () => {
  const projects = parseResourceNames("project");

  test("render back every file of the projects resource", async () => {
    const generator = buildRegistry(REGISTRY_SOURCES).items.find(({ name }) => name === "resource");
    const files = renderResource(generator?.files ?? [], projects, "P");

    expect(files.length).toBeGreaterThan(15);
    for (const file of files) {
      expect({ path: file.path, content: file.content }).toEqual({
        path: file.path,
        content: await readFile(join(REGISTRY_SOURCES.www, file.path), "utf8"),
      });
    }
  });
});

describe("resource names", () => {
  test("are one lowercase word, with a plural that defaults to an s", () => {
    expect(parseResourceNames("invoice")).toEqual({ singular: "invoice", plural: "invoices" });
    expect(parseResourceNames("person", "people")).toEqual({
      singular: "person",
      plural: "people",
    });
  });

  test("refuse what the generator can't name everywhere", () => {
    for (const name of [undefined, "", "Invoice", "purchase-order", "line item", "item2"]) {
      expect(() => parseResourceNames(name)).toThrow("one lowercase word");
    }
    expect(() => parseResourceNames("sheep", "sheep")).toThrow("plural");
  });

  test("take the first free letter of the name as their hotkey, never G", () => {
    expect(pickHotkey(parseResourceNames("invoice"), new Set(["O", "S", "P"]))).toBe("I");
    expect(pickHotkey(parseResourceNames("gift"), new Set(["I"]))).toBe("F");
    expect(pickHotkey(parseResourceNames("so"), new Set(["S", "O"]))).toBeUndefined();
  });
});
