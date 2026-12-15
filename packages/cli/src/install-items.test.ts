import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vite-plus/test";

import type { Registry, RegistryItem } from "../registry/schema";
import { installItems } from "./install-items";
import type { ProjectState } from "./project-state";

const item = (
  overrides: Partial<RegistryItem> & Pick<RegistryItem, "name" | "kind">,
): RegistryItem => ({
  title: overrides.name,
  description: "",
  isHidden: false,
  files: [],
  items: [],
  dependencies: {},
  devDependencies: {},
  scripts: {},
  bindings: [],
  triggers: [],
  exports: [],
  env: [],
  notes: "",
  replaces: [],
  ...overrides,
});

const registry: Registry = {
  version: 1,
  catalog: {},
  designSystemIndex: "# Index\n",
  items: [
    item({ name: "core", kind: "core" }),
    item({
      name: "badge",
      kind: "component",
      files: [{ path: "src/web/design-system/primitives/badge.tsx", content: "export {};\n" }],
    }),
    item({
      name: "storage",
      kind: "addon",
      files: [{ path: "src/api/features/files/routes.ts", content: "export {};\n" }],
      bindings: [{ name: "FILES", comment: "Uploads.", code: 'bindings.r2("x")' }],
    }),
  ],
};

const state: ProjectState = { version: 1, name: "acme", title: "Acme", items: ["core"], files: {} };
const placeholders = { name: "acme", title: "Acme", vite: "", cli: "^0.0.0" };
const PACKAGE_JSON =
  '{\n  "name": "acme",\n  "devDependencies": {},\n  "scripts": {},\n  "dependencies": {}\n}\n';

/** A project as a person may leave it: markers removed from the shared files. */
function projectWithoutMarkers() {
  const dir = mkdtempSync(join(tmpdir(), "dashkit-install-"));
  writeFileSync(join(dir, "package.json"), PACKAGE_JSON);
  writeFileSync(join(dir, "cloudflare.config.ts"), "export default {};\n");
  writeFileSync(join(dir, ".dev.vars.example"), "APP_NAME=acme\n");
  writeFileSync(
    join(dir, "CLAUDE.md"),
    "<!-- dashkit:installed:start -->\n<!-- dashkit:installed:end -->\n",
  );
  return dir;
}

const findItem = (name: string) => registry.items.find((candidate) => candidate.name === name);

test("a failed add writes nothing", () => {
  const dir = projectWithoutMarkers();
  const storage = findItem("storage");
  if (storage === undefined) {
    throw new Error("fixture has no storage item");
  }
  expect(() =>
    installItems({ projectDir: dir, registry, state, items: [storage], placeholders }),
  ).toThrow(/dashkit:bindings/);
  expect(readdirSync(dir).toSorted()).toEqual(
    [".dev.vars.example", "CLAUDE.md", "cloudflare.config.ts", "package.json"].toSorted(),
  );
});

test("a component installs in a project without env or bindings markers", () => {
  const dir = projectWithoutMarkers();
  const badge = findItem("badge");
  if (badge === undefined) {
    throw new Error("fixture has no badge item");
  }
  const result = installItems({ projectDir: dir, registry, state, items: [badge], placeholders });
  expect(result.written).toEqual(["src/web/design-system/primitives/badge.tsx"]);
  expect(result.state.items).toContain("badge");
  expect(readFileSync(join(dir, "CLAUDE.md"), "utf8")).toContain("Components: badge.");
});

test("package.json keeps its bytes when its entries do not change", () => {
  const dir = projectWithoutMarkers();
  const badge = findItem("badge");
  if (badge === undefined) {
    throw new Error("fixture has no badge item");
  }
  const result = installItems({ projectDir: dir, registry, state, items: [badge], placeholders });
  expect(result.changesPackages).toBe(false);
  expect(readFileSync(join(dir, "package.json"), "utf8")).toBe(PACKAGE_JSON);
});

test("an image or a font arrives byte for byte", () => {
  const projectDir = projectWithoutMarkers();
  // Bytes that are not valid UTF-8 (a PNG signature): read as text they would be mangled.
  const bytes = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0xff, 0x00]);
  const logo = item({
    name: "logo",
    kind: "component",
    files: [
      {
        path: "public/logo.png",
        content: btoa(String.fromCodePoint(...bytes)),
        encoding: "base64",
      },
    ],
  });

  installItems({
    projectDir,
    registry: { ...registry, items: [...registry.items, logo] },
    state,
    items: [logo],
    placeholders,
  });

  expect([...readFileSync(join(projectDir, "public/logo.png"))]).toEqual([...bytes]);
});
