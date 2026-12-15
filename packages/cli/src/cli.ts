#!/usr/bin/env node
import { existsSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";

import { addItems } from "./commands/add";
import { addResource } from "./commands/add-resource";
import { describeItem } from "./commands/info";
import { initProject } from "./commands/init";
import { listItems } from "./commands/list";
import { loadRegistry } from "./load-registry";
import { STATE_FILE, readProjectState } from "./project-state";
import { report } from "./report";

const USAGE = `dashkit: a Cloudflare dashboard on Vite+, Hono and React, then what you need on top.

  dashkit init [name]              create a project (asks what to include in a terminal)
      --addons auth,storage        add-ons to include (dashkit list shows them)
      --components all|none|a,b    components to include (default: none, add them as screens need them)
      --title "Acme admin"         the product's name (default: from the folder)
      --owner-email you@x.com      the first account, the admin (with auth)
      --yes                        ask nothing; take the flags and the defaults
  dashkit add <name…>              add components or add-ons with what they need
      --overwrite                  replace files you changed since dashkit wrote them
  dashkit add resource <name>      a table, an API with tests and its pages (--plural <word>)
  dashkit list [--json]            everything a project can add
  dashkit info <name>              what an item brings and needs

  --registry <path|url>            use another registry (a company's own items)
  --no-install                     write files only; skip vp install and the checks`;

const { positionals, values } = parseArgs({
  allowPositionals: true,
  allowNegative: true,
  options: {
    addons: { type: "string" },
    components: { type: "string" },
    title: { type: "string" },
    "owner-email": { type: "string" },
    plural: { type: "string" },
    registry: { type: "string" },
    cli: { type: "string" },
    install: { type: "boolean", default: true },
    overwrite: { type: "boolean", default: false },
    json: { type: "boolean", default: false },
    yes: { type: "boolean", default: false },
    help: { type: "boolean", short: "h", default: false },
  },
});

const splitList = (value: string | undefined) =>
  value === undefined
    ? undefined
    : value
        .split(",")
        .map((part) => part.trim())
        .filter((part) => part !== "");

const projectDir = process.cwd();
const installedHere = () =>
  existsSync(join(projectDir, STATE_FILE)) ? readProjectState(projectDir) : undefined;

async function main() {
  const [command, ...rest] = positionals;
  if (values.help || command === undefined) {
    report(USAGE);
    return;
  }
  if (command === "init") {
    await initProject({
      directory: rest[0],
      title: values.title,
      addons: splitList(values.addons),
      components: splitList(values.components),
      ownerEmail: values["owner-email"],
      registrySource: values.registry,
      cliSpec: values.cli,
      isInteractive: !values.yes && process.stdin.isTTY,
      shouldInstall: values.install,
    });
  } else if (command === "add" && rest[0] === "resource") {
    await addResource({
      projectDir,
      singular: rest[1],
      plural: values.plural,
      registrySource: values.registry,
      shouldInstall: values.install,
    });
  } else if (command === "add") {
    if (rest.length === 0) {
      throw new Error("Name what to add: dashkit add data-table (dashkit list shows every name).");
    }
    await addItems({
      projectDir,
      names: rest,
      registrySource: values.registry,
      shouldOverwrite: values.overwrite,
      shouldInstall: values.install,
    });
  } else if (command === "list") {
    const state = installedHere();
    listItems(
      await loadRegistry(values.registry ?? state?.registry),
      state?.items ?? [],
      values.json,
    );
  } else if (command === "info" && rest[0] !== undefined) {
    describeItem(await loadRegistry(values.registry ?? installedHere()?.registry), rest[0]);
  } else {
    throw new Error(`Unknown command "${positionals.join(" ")}".\n\n${USAGE}`);
  }
}

try {
  await main();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
