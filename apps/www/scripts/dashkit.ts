// DashKit's command line: vp run dashkit add resource <name> [--plural <plural>].
// It writes a resource in the shape of the projects one (table, API, tests, pages, routes), adds
// its migration, and leaves it passing vp check and vp test; then shape its fields to fit.
import { execFileSync } from "node:child_process";
import { access, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { parseArgs } from "node:util";

import {
  parseResourceNames,
  pickHotkey,
  renderResource,
  renderTable,
} from "./dashkit/render-resource";
import type { ResourceNames } from "./dashkit/render-resource";

const SCHEMA = "src/shared/db/schema.ts";
const API_ENTRY = "src/api/index.ts";
const ROUTES_DIR = "src/web/routes/_app";

// A command line speaks on stdout; console is for diagnostics.
const report = (text: string) => process.stdout.write(`${text}\n`);

const exists = (path: string) =>
  access(path).then(
    () => true,
    () => false,
  );

async function takenHotkeys() {
  const files = await readdir(ROUTES_DIR, { recursive: true });
  const sources = await Promise.all(
    files
      .filter((file) => file.endsWith(".tsx"))
      .map((file) => readFile(`${ROUTES_DIR}/${file}`, "utf8")),
  );
  return new Set(
    sources.flatMap((source) =>
      [...source.matchAll(/hotkey: "([A-Z])"/g)].flatMap((match) => match[1] ?? []),
    ),
  );
}

async function refuseExisting(names: ResourceNames) {
  const schema = await readFile(SCHEMA, "utf8");
  const clashes = [
    ...((await exists(`src/web/features/${names.plural}`))
      ? [`src/web/features/${names.plural}`]
      : []),
    ...((await exists(`src/api/features/${names.plural}`))
      ? [`src/api/features/${names.plural}`]
      : []),
    ...(schema.includes(`sqliteTable(\n  "${names.singular}"`) ||
    schema.includes(`sqliteTable("${names.singular}"`)
      ? [`the ${names.singular} table in ${SCHEMA}`]
      : []),
  ];
  if (clashes.length > 0) {
    throw new Error(`A ${names.singular} resource already exists: ${clashes.join(", ")}.`);
  }
}

// An import line's module path, to keep the feature imports in order.
const byPath = (line: string) => /"([^"]+)"/.exec(line)?.[1] ?? line;

// Mounts the resource's routes on the API: its import among the others, in order, and its route
// last in the chain that AppType is taken from.
function mountRoutes(entry: string, names: ResourceNames) {
  const routesName = `${names.singular}Routes`;
  const featureImports = /(?:import \{ \w+ \} from "\.\/features\/[^"]+\/routes";\n)+/;
  const block = featureImports.exec(entry)?.[0];
  const route = /(\n {2}\.route\("\/api\/[^"]+", \w+\));/;
  if (block === undefined || !route.test(entry)) {
    throw new Error(
      `Couldn’t find where to mount the routes in ${API_ENTRY}: add .route("/api/${names.plural}", ${routesName}) by hand.`,
    );
  }
  const lines = [
    ...block.trimEnd().split("\n"),
    `import { ${routesName} } from "./features/${names.plural}/routes";`,
  ];
  const sorted = lines.sort((first, second) => byPath(first).localeCompare(byPath(second)));
  return entry
    .replace(block, `${sorted.join("\n")}\n`)
    .replace(route, `$1\n  .route("/api/${names.plural}", ${routesName});`);
}

const run = (command: string, args: Array<string>) =>
  execFileSync(command, args, { stdio: "inherit" });

async function addResource(names: ResourceNames) {
  await refuseExisting(names);
  const hotkey = pickHotkey(names, await takenHotkeys());
  const entry = mountRoutes(await readFile(API_ENTRY, "utf8"), names);

  for (const file of await renderResource(names, hotkey)) {
    await mkdir(dirname(file.path), { recursive: true });
    await writeFile(file.path, file.content);
    report(`  wrote ${file.path}`);
  }
  await writeFile(SCHEMA, `${await readFile(SCHEMA, "utf8")}\n${await renderTable(names)}`);
  await writeFile(API_ENTRY, entry);
  report(`  added the ${names.singular} table to ${SCHEMA} and mounted /api/${names.plural}`);

  run("vp", ["run", "db:generate", "--name", names.plural]);
  // The build writes the route tree, which the type check of the new pages needs.
  run("vp", ["build"]);
  run("vp", ["check", "--fix"]);

  report(`
${names.plural} is ready at /${names.plural}${hotkey === undefined ? "" : ` (G then ${hotkey})`}. Next:
  1. vp run db:migrate:local, then open it in vp dev.
  2. Shape its fields: the table in ${SCHEMA}, then vp run db:generate; the Zod schema in
     src/shared/${names.plural}.ts; the form, columns and page in src/web/features/${names.plural}/.
  3. Pick its icon and group in src/web/routes/_app/${names.plural}.tsx.
  4. vp check and vp test.`);
}

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { plural: { type: "string" } },
});
const [command, kind, name] = positionals;

if (command !== "add" || kind !== "resource") {
  console.error("Usage: vp run dashkit add resource <name> [--plural <plural>]");
  process.exitCode = 1;
} else {
  try {
    await addResource(parseResourceNames(name, values.plural));
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
