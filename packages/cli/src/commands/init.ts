import { cancel, intro, isCancel, multiselect, outro, select, text } from "@clack/prompts";
import { existsSync, readdirSync } from "node:fs";
import { basename, resolve } from "node:path";

import type { Registry } from "../../registry/schema";
import { CLI_DEPENDENCY } from "../cli-version";
import { installItems } from "../install-items";
import { loadRegistry } from "../load-registry";
import { parseProjectName, titleFromName } from "../placeholders";
import { writeProjectState } from "../project-state";
import { report } from "../report";
import { resolveItems } from "../resolve-items";
import { hasTables, runInProject } from "../run-in-project";
import { reportNotes } from "./add";

type InitInput = {
  directory?: string;
  title?: string;
  addons?: ReadonlyArray<string>;
  /** "all", "none" or names. */
  components?: ReadonlyArray<string>;
  ownerEmail?: string;
  registrySource?: string;
  /** The version spec the project's package.json gets for dashkit-cli; the e2e links the local one. */
  cliSpec?: string;
  isInteractive: boolean;
  shouldInstall: boolean;
};

const listed = (registry: Registry, kinds: ReadonlyArray<string>) =>
  registry.items.filter(({ kind, isHidden }) => !isHidden && kinds.includes(kind));

function stopIfCancelled(value: unknown): asserts value is string | ReadonlyArray<string> {
  if (isCancel(value) || typeof value === "symbol") {
    cancel("Nothing was created.");
    process.exit(0);
  }
}

const answeredText = (value: string | symbol) => {
  stopIfCancelled(value);
  return typeof value === "string" ? value : "";
};

const answeredList = (value: ReadonlyArray<string> | symbol) => {
  stopIfCancelled(value);
  return typeof value === "string" ? [value] : value;
};

/** Asks what the flags left open. */
async function ask(registry: Registry, input: InitInput) {
  intro("DashKit");
  const directory =
    input.directory ??
    answeredText(
      await text({
        message: "Project name (also its folder and Worker)",
        placeholder: "acme-admin",
        validate: (value = "") => {
          try {
            parseProjectName(value);
            return undefined;
          } catch (error) {
            return error instanceof Error ? error.message : String(error);
          }
        },
      }),
    );
  const addons =
    input.addons ??
    answeredList(
      await multiselect({
        message: "Add-ons (space to pick, enter to go on; add more later with dashkit add)",
        options: listed(registry, ["addon"]).map(({ name, title, description }) => ({
          value: name,
          label: title,
          hint: description.split(". ")[0],
        })),
        required: false,
      }),
    );
  const components = input.components ?? [
    answeredText(
      await select({
        message: "Components",
        options: [
          { value: "all", label: "Every component", hint: "the full design system" },
          { value: "none", label: "Only the shell", hint: "add each one when a screen needs it" },
        ],
      }),
    ),
  ];
  const needsOwner = resolveItems(registry, addons, []).some(({ name }) => name === "auth");
  const ownerEmail =
    input.ownerEmail ??
    (needsOwner
      ? answeredText(
          await text({
            message: "Your email: it creates the first account, the admin (kept in .dev.vars)",
            placeholder: "you@example.com",
            validate: (value = "") =>
              /^[^\s@]+@[^\s@]+$/.test(value) ? undefined : "Enter an email address.",
          }),
        )
      : undefined);
  return { directory, addons, components, ownerEmail };
}

/** Creates a project: the core, the chosen add-ons and components, installed and passing its checks. */
export async function initProject(input: InitInput) {
  const registry = await loadRegistry(input.registrySource);
  const answers = input.isInteractive
    ? await ask(registry, input)
    : {
        directory: input.directory,
        addons: input.addons ?? [],
        components: input.components ?? ["none"],
        ownerEmail: input.ownerEmail,
      };
  if (answers.directory === undefined) {
    throw new Error("Name the project: dashkit init <name> (or run it in a terminal to be asked).");
  }
  const projectDir = resolve(answers.directory);
  const name = parseProjectName(basename(projectDir));
  if (existsSync(projectDir) && readdirSync(projectDir).length > 0) {
    throw new Error(`${projectDir} is not empty: pick a new folder.`);
  }

  const componentNames = answers.components.includes("all")
    ? listed(registry, ["component", "hook", "system"]).map(({ name: item }) => item)
    : answers.components.filter((item) => item !== "none");
  const items = resolveItems(registry, ["core", ...answers.addons, ...componentNames], []);
  const title = input.title ?? titleFromName(name);
  const state = {
    version: 1 as const,
    name,
    title,
    registry: input.registrySource,
    items: [],
    files: {},
  };
  const result = installItems({
    projectDir,
    registry,
    state,
    items,
    placeholders: {
      name,
      title,
      vite: registry.catalog.vite ?? "",
      cli: input.cliSpec ?? CLI_DEPENDENCY,
    },
    localEnv: answers.ownerEmail === undefined ? {} : { OWNER_EMAIL: answers.ownerEmail },
  });
  writeProjectState(projectDir, result.state);
  report(`Created ${name} with ${items.map(({ name: item }) => item).join(", ")}.`);

  if (input.shouldInstall) {
    runInProject(projectDir, "git", ["init", "--quiet"]);
    runInProject(projectDir, "vp", ["install"]);
    runInProject(projectDir, "vp", ["run", "cf-typegen"]);
    if (hasTables(projectDir)) {
      runInProject(projectDir, "vp", ["run", "db:generate", "--name", "init"]);
      runInProject(projectDir, "vp", ["run", "db:migrate:local"]);
    }
    // The build writes the route tree and the API mount, which type checking needs.
    runInProject(projectDir, "vp", ["build"]);
    runInProject(projectDir, "vp", ["check", "--fix"]);
  }
  reportNotes(items);
  report(
    input.shouldInstall
      ? `\nNext: cd ${answers.directory} && vp dev`
      : `\nFiles only (--no-install): packages, the Env type, migrations, build and checks were skipped.\nNext: cd ${answers.directory} && vp install && vp build && vp dev`,
  );
  if (input.isInteractive) {
    outro("Ready.");
  }
}
