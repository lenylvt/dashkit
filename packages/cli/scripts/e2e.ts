// Creates real projects with the CLI (core only, each add-on, everything plus a resource) in a
// temporary folder and runs what their CI runs. Slow and online (it installs packages): run it
// before calling a change to the template, the CLI or an item done.
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { buildRegistry } from "../registry/build-registry";
import { REGISTRY_SOURCES } from "../registry/registry-sources";

const CLI = fileURLToPath(new URL("../src/cli.ts", import.meta.url));
// Each project installs this checkout's CLI, not the published one, so `vpx dashkit add` runs it.
const CLI_SPEC = `link:${fileURLToPath(new URL("..", import.meta.url))}`;
const addons = buildRegistry(REGISTRY_SOURCES)
  .items.filter(({ kind }) => kind === "addon")
  .map(({ name }) => name);

type Scenario = { name: string; init: Array<string>; then?: Array<Array<string>> };

const only = process.argv.slice(2);
const scenarios: Array<Scenario> = [
  { name: "core-only", init: [] },
  ...addons.map((addon) => ({ name: `addon-${addon}`, init: ["--addons", addon] })),
  {
    name: "everything",
    init: ["--addons", addons.join(","), "--components", "all"],
    then: [["add", "resource", "invoice"]],
  },
].filter(({ name }) => only.length === 0 || only.includes(name));

const root = mkdtempSync(join(tmpdir(), "dashkit-e2e-"));
const run = (cwd: string, command: string, args: ReadonlyArray<string>) =>
  execFileSync(command, args, { cwd, stdio: "inherit" });

const failures: Array<string> = [];
for (const scenario of scenarios) {
  const projectDir = join(root, scenario.name);
  process.stdout.write(`\n▶ ${scenario.name} (${projectDir})\n`);
  try {
    run(root, "vpx", [
      CLI,
      "init",
      scenario.name,
      "--yes",
      "--owner-email",
      "owner@example.com",
      "--cli",
      CLI_SPEC,
      ...scenario.init,
    ]);
    for (const step of scenario.then ?? []) {
      // The project's own CLI, as a person would run it.
      run(projectDir, "vpx", ["dashkit", ...step]);
    }
    run(projectDir, "vp", ["check"]);
    run(projectDir, "vp", ["test"]);
    run(projectDir, "vp", ["build"]);
  } catch {
    failures.push(scenario.name);
  }
}

process.stdout.write(
  failures.length === 0
    ? `\n${scenarios.length === 1 ? "The project passes" : `All ${scenarios.length} projects pass`} check, test and build.\n`
    : `\nFailed: ${failures.join(", ")}. The projects are kept in ${root}.\n`,
);
process.exitCode = failures.length === 0 ? 0 : 1;
