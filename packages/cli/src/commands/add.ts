import { isCancel, multiselect } from "@clack/prompts";

import { loadRegistry } from "../load-registry";
import { CLI_DEPENDENCY } from "../cli-version";
import { installItems } from "../install-items";
import { readProjectState, writeProjectState } from "../project-state";
import { report } from "../report";
import { resolveItems } from "../resolve-items";
import { hasTables, runInProject } from "../run-in-project";
import type { Registry, RegistryItem } from "../../registry/schema";

type AddInput = {
  projectDir: string;
  /** Empty in a terminal: dashkit asks which to add. */
  names: ReadonlyArray<string>;
  isInteractive?: boolean;
  registrySource?: string;
  shouldOverwrite: boolean;
  shouldInstall: boolean;
  /** Off when the caller adds something on top (add resource), so "already installed" is not the last word. */
  shouldReportNothingToAdd?: boolean;
};

/** Installs items and what they need into an existing project, then brings it back to a passing state. */
export async function addItems({
  projectDir,
  names,
  registrySource,
  shouldOverwrite,
  shouldInstall,
  shouldReportNothingToAdd = true,
  isInteractive = false,
}: AddInput) {
  const state = readProjectState(projectDir);
  const registry = await loadRegistry(registrySource ?? state.registry);
  const picked =
    names.length > 0 || !isInteractive ? names : await pickItems(registry, state.items);
  if (picked.length === 0) {
    throw new Error("Name what to add: dashkit add data-table (dashkit list shows every name).");
  }
  const items = resolveItems(registry, picked, state.items);
  if (items.length === 0) {
    if (shouldReportNothingToAdd) {
      report(`Already installed: ${picked.join(", ")}.`);
    }
    return { state, items };
  }
  const placeholders = {
    name: state.name,
    title: state.title,
    vite: registry.catalog.vite ?? "",
    cli: CLI_DEPENDENCY,
  };
  const result = installItems({
    projectDir,
    registry,
    state,
    items,
    placeholders,
    shouldOverwrite,
  });
  writeProjectState(projectDir, result.state);
  report(`Added ${items.map(({ name }) => name).join(", ")} (${result.written.length} files).`);

  if (shouldInstall) {
    afterInstall(projectDir, items);
    if (result.changesPackages) {
      // A running dev server keeps its old prebundled packages and can hang on a blank page.
      report("New packages: if vp dev is running, restart it with vp dev --force.");
    }
  } else {
    report("Files only: run vp install, then vp check, before vp dev.");
  }
  reportNotes(items);
  return { state: result.state, items };
}

/** In a terminal, `dashkit add` alone lists what the project can still add. */
async function pickItems(registry: Registry, installed: ReadonlyArray<string>) {
  const choices = registry.items.filter(
    ({ isHidden, kind, name }) =>
      !isHidden && kind !== "core" && kind !== "generator" && !installed.includes(name),
  );
  const picked = await multiselect({
    message: "What to add (space to pick, enter to install)",
    options: choices.map(({ name, kind, description }) => ({
      value: name,
      label: name,
      hint: `${kind}: ${description.split(". ")[0] ?? ""}`,
    })),
    required: false,
  });
  return isCancel(picked) ? [] : picked;
}

/** What a project needs after new files: packages, the Env type, the migration of new tables. */
export function afterInstall(projectDir: string, items: ReadonlyArray<RegistryItem>) {
  runInProject(projectDir, "vp", ["install"]);
  if (items.some((item) => item.bindings.length > 0)) {
    runInProject(projectDir, "vp", ["run", "cf-typegen"]);
  }
  const addsTables = items.some((item) =>
    item.files.some(({ path }) => path.startsWith("src/shared/db/tables/")),
  );
  if (addsTables && hasTables(projectDir)) {
    runInProject(projectDir, "vp", [
      "run",
      "db:generate",
      "--name",
      items.map(({ name }) => name).join("-"),
    ]);
    runInProject(projectDir, "vp", ["run", "db:migrate:local"]);
  }
}

/** What each new add-on asks of you: secrets to fill in, notes for the agent. */
export function reportNotes(items: ReadonlyArray<RegistryItem>) {
  const secrets = items.flatMap((item) => item.env.map(({ name }) => name));
  if (secrets.length > 0) {
    report(
      `\nCheck .dev.vars for ${secrets.join(", ")} (secrets are generated; fill in the rest).`,
    );
    report(`In production: vpx cf workers secrets update <NAME> for each.`);
  }
  for (const item of items.filter(({ notes }) => notes !== "")) {
    report(`- ${item.notes}`);
  }
}
