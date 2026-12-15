import { readFile, realpath } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { expect, test } from "vite-plus/test";

const repoHook = fileURLToPath(new URL("../../../.claude/hooks/vite-plus.sh", import.meta.url));
const templateHook = fileURLToPath(
  new URL("../template/.claude/hooks/vite-plus.sh", import.meta.url),
);

// The repo runs the hook it ships: a link that breaks when the template moves would silently stop it.
test("the repo's Claude Code hook is the template's own", async () => {
  expect(await realpath(repoHook)).toBe(await realpath(templateHook));
  expect(await readFile(repoHook, "utf8")).toContain("vp");
});
