import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { loadRegistry } from "../load-registry";
import { report } from "../report";
import { findItem } from "../resolve-items";
import { parseResourceNames, pickHotkey, renderResource } from "../resource-names";
import type { ResourceNames } from "../resource-names";
import { runInProject } from "../run-in-project";
import { addItems } from "./add";

const ROUTES_DIR = "src/web/routes/_app";

function takenHotkeys(projectDir: string) {
  const routes = join(projectDir, ROUTES_DIR);
  const files = existsSync(routes)
    ? readdirSync(routes, { recursive: true, encoding: "utf8" })
    : [];
  return new Set(
    files
      .filter((path) => path.endsWith(".tsx"))
      .flatMap((path) => [
        ...readFileSync(join(routes, path), "utf8").matchAll(/hotkey: "([A-Z])"/g),
      ])
      .flatMap((match) => match[1] ?? []),
  );
}

function refuseExisting(projectDir: string, names: ResourceNames) {
  const clashes = [
    `src/web/features/${names.plural}`,
    `src/api/features/${names.plural}`,
    `src/shared/db/tables/${names.plural}.ts`,
  ].filter((path) => existsSync(join(projectDir, path)));
  if (clashes.length > 0) {
    throw new Error(`A ${names.singular} resource already exists: ${clashes.join(", ")}.`);
  }
}

type AddResourceInput = {
  projectDir: string;
  singular: string | undefined;
  plural?: string;
  registrySource?: string;
  shouldInstall: boolean;
};

/**
 * A resource in the shape of the reference one: table, schemas, API with tests, list and record
 * pages. Installs what it needs first (accounts, database, the components its pages use).
 */
export async function addResource({
  projectDir,
  singular,
  plural,
  registrySource,
  shouldInstall,
}: AddResourceInput) {
  const names = parseResourceNames(singular, plural);
  refuseExisting(projectDir, names);
  const { state } = await addItems({
    projectDir,
    names: ["resource"],
    registrySource,
    shouldOverwrite: false,
    shouldInstall,
    shouldReportNothingToAdd: false,
  });
  const generator = findItem(await loadRegistry(registrySource ?? state.registry), "resource");
  const hotkey = pickHotkey(names, takenHotkeys(projectDir));

  for (const file of renderResource(generator.files, names, hotkey)) {
    const target = join(projectDir, file.path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, file.content);
    report(`  wrote ${file.path}`);
  }

  if (shouldInstall) {
    runInProject(projectDir, "vp", ["run", "db:generate", "--name", names.plural]);
    runInProject(projectDir, "vp", ["run", "db:migrate:local"]);
    // The build writes the route tree, which the type check of the new pages needs.
    runInProject(projectDir, "vp", ["build"]);
    runInProject(projectDir, "vp", ["check", "--fix"]);
  }

  report(`
${names.plural} is ready at /${names.plural}${hotkey === undefined ? "" : ` (G then ${hotkey})`}. Next:
  1. Open it in vp dev.
  2. Shape its fields: the table in src/shared/db/tables/${names.plural}.ts, then vp run db:generate; the Zod
     schema in src/shared/${names.plural}.ts; the form, columns and page in src/web/features/${names.plural}/.
  3. Pick its icon and group in src/web/routes/_app/${names.plural}.tsx.
  4. vp check and vp test.`);
}
