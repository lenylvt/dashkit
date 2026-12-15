import { expect, test } from "vite-plus/test";

import type { Registry, RegistryItem } from "../registry/schema";
import { resolveItems } from "./resolve-items";

const item = (name: string, items: Array<string> = []): RegistryItem => ({
  name,
  kind: "component",
  title: name,
  description: "",
  isHidden: false,
  files: [],
  items,
  dependencies: {},
  devDependencies: {},
  scripts: {},
  bindings: [],
  triggers: [],
  exports: [],
  env: [],
  notes: "",
  replaces: [],
});

const registry: Registry = {
  version: 1,
  catalog: {},
  designSystemIndex: "",
  items: [
    item("core"),
    item("db"),
    item("mail"),
    item("auth", ["db", "mail"]),
    item("storage", ["auth", "db"]),
  ],
};

test("installs what an item needs before it, once", () => {
  expect(resolveItems(registry, ["storage"], []).map(({ name }) => name)).toEqual([
    "db",
    "mail",
    "auth",
    "storage",
  ]);
});

test("skips what the project has", () => {
  expect(resolveItems(registry, ["storage"], ["db", "mail"]).map(({ name }) => name)).toEqual([
    "auth",
    "storage",
  ]);
});

test("says when a name does not exist", () => {
  expect(() => resolveItems(registry, ["stroage"], [])).toThrow(
    /No item is named "stroage". Did you mean storage/,
  );
});
