import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, test } from "vite-plus/test";

import { renderApiFeatures, writeApiFeatures } from "./api-features";

const roots: Array<string> = [];
function projectWith(folders: Record<string, boolean>) {
  const root = mkdtempSync(join(tmpdir(), "dashkit-features-"));
  roots.push(root);
  for (const [folder, hasRoutes] of Object.entries(folders)) {
    mkdirSync(join(root, "src/api/features", folder), { recursive: true });
    if (hasRoutes) {
      writeFileSync(join(root, "src/api/features", folder, "routes.ts"), "");
    }
  }
  return root;
}

afterEach(() => {
  for (const root of roots.splice(0)) {
    rmSync(root, { recursive: true });
  }
});

describe("renderApiFeatures", () => {
  test("mounts each folder at its name, sorted, with a camelCase import", () => {
    const output = renderApiFeatures(["projects", "audit-log"]);
    expect(output).toContain('import { routes as auditLog } from "./features/audit-log/routes";');
    expect(output).toContain(
      'new Hono<AppEnv>().route("/audit-log", auditLog).route("/projects", projects);',
    );
  });

  test("still exports an app when there is no feature yet", () => {
    expect(renderApiFeatures([])).toContain("export const features = new Hono<AppEnv>();");
  });
});

describe("writeApiFeatures", () => {
  test("mounts only folders with a routes.ts, and rewrites nothing when nothing changed", () => {
    const root = projectWith({ projects: true, drafts: false });
    expect(writeApiFeatures(root)).toBe(true);
    const output = readFileSync(join(root, "src/api/features.gen.ts"), "utf8");
    expect(output).toContain('.route("/projects", projects)');
    expect(output).not.toContain("drafts");
    expect(writeApiFeatures(root)).toBe(false);
  });
});
