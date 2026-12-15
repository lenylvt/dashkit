import { randomBytes } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { z } from "zod";

import type { Registry, RegistryItem } from "../registry/schema";
import { mergeProjectLines, projectDesignSystemIndex } from "./design-system-index";
import { replaceManagedBlock } from "./managed-block";
import { fillPlaceholders } from "./placeholders";
import type { Placeholders } from "./placeholders";
import { hashContent } from "./project-state";
import type { ProjectState } from "./project-state";
import { findItem } from "./resolve-items";

const INDEX_PATH = "src/web/design-system/INDEX.md";

type InstallInput = {
  projectDir: string;
  registry: Registry;
  state: ProjectState;
  items: ReadonlyArray<RegistryItem>;
  placeholders: Placeholders;
  /** Replace files changed since dashkit wrote them, instead of stopping. */
  shouldOverwrite?: boolean;
  /** Values for .dev.vars, such as OWNER_EMAIL; a name ending in _SECRET gets random bytes. */
  localEnv?: Record<string, string>;
};

function writeProjectFile(projectDir: string, path: string, content: string) {
  const target = join(projectDir, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
  // Git hooks and Claude Code hooks are scripts.
  if (content.startsWith("#!")) {
    chmodSync(target, 0o755);
  }
}

/**
 * Writes the items' files, then the files the CLI shares with you (package.json, the marked blocks,
 * INDEX.md), and returns the new state. A file you changed since dashkit wrote it stops everything
 * before anything is written, unless `shouldOverwrite`.
 */
export function installItems({
  projectDir,
  registry,
  state,
  items,
  placeholders,
  shouldOverwrite = false,
  localEnv = {},
}: InstallInput) {
  // A later item wins a path: an add-on that replaces a core file comes after the core.
  const writes = new Map<string, string>();
  // A generator's files are templates the CLI renders under another name (add resource).
  for (const item of items.filter(({ kind }) => kind !== "generator")) {
    for (const file of item.files) {
      writes.set(file.path, fillPlaceholders(file.content, placeholders));
    }
  }

  const conflicts: Array<string> = [];
  const toWrite: Array<[string, string]> = [];
  for (const [path, content] of writes) {
    const target = join(projectDir, path);
    if (!existsSync(target)) {
      toWrite.push([path, content]);
      continue;
    }
    const current = readFileSync(target, "utf8");
    if (current === content) {
      continue;
    }
    if (shouldOverwrite || state.files[path] === hashContent(current)) {
      toWrite.push([path, content]);
    } else {
      conflicts.push(path);
    }
  }
  if (conflicts.length > 0) {
    throw new Error(
      `These files changed since dashkit wrote them, so nothing was installed:\n  ${conflicts.join("\n  ")}\nCommit or move your changes, then run again with --overwrite.`,
    );
  }

  for (const [path, content] of toWrite) {
    writeProjectFile(projectDir, path, content);
  }
  const nextState: ProjectState = {
    ...state,
    items: [...new Set([...state.items, ...items.map(({ name }) => name)])],
    files: {
      ...state.files,
      ...Object.fromEntries([...writes].map(([path, content]) => [path, hashContent(content)])),
    },
  };
  writeSharedFiles(projectDir, registry, nextState, placeholders, localEnv);
  return { state: nextState, written: toWrite.map(([path]) => path) };
}

const packageJsonSchema = z.looseObject({
  scripts: z.record(z.string(), z.string()).optional(),
  dependencies: z.record(z.string(), z.string()).optional(),
  devDependencies: z.record(z.string(), z.string()).optional(),
});

const sortKeys = (record: Record<string, string>) =>
  Object.fromEntries(
    Object.entries(record).toSorted(([first], [second]) => first.localeCompare(second)),
  );

function updateFile(projectDir: string, path: string, change: (source: string) => string) {
  const target = join(projectDir, path);
  if (existsSync(target)) {
    writeFileSync(target, change(readFileSync(target, "utf8")));
  }
}

/** A comment of several lines, then the entry. */
const commented = (comment: string, prefix: string, entry: string) => [
  ...comment
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => `${prefix}${line}`),
  ...entry.split("\n"),
];

function localValue(name: string, localEnv: Record<string, string>) {
  return localEnv[name] ?? (name.endsWith("_SECRET") ? randomBytes(32).toString("base64") : "");
}

/** Everything the installed items say about files they share: rewritten whole each time, so it stays true. */
function writeSharedFiles(
  projectDir: string,
  registry: Registry,
  state: ProjectState,
  placeholders: Placeholders,
  localEnv: Record<string, string>,
) {
  const installed = state.items.map((name) => findItem(registry, name));

  updateFile(projectDir, "package.json", (source) => {
    const manifest = packageJsonSchema.parse(JSON.parse(source));
    // What the project already says wins: a version you bumped or a script you rewrote stays.
    const merged = (key: "dependencies" | "devDependencies" | "scripts") =>
      sortKeys(
        Object.fromEntries([
          ...installed.flatMap((item) => Object.entries(item[key])),
          ...Object.entries(manifest[key] ?? {}),
        ]),
      );
    return `${JSON.stringify(
      {
        ...manifest,
        scripts: merged("scripts"),
        dependencies: merged("dependencies"),
        devDependencies: merged("devDependencies"),
      },
      null,
      2,
    )}\n`;
  });

  const configBlock = (
    source: string,
    block: "bindings" | "triggers" | "exports",
    entries: ReadonlyArray<{ name: string; comment: string; code: string }>,
  ) =>
    replaceManagedBlock(
      source,
      block,
      entries.flatMap(({ name, comment, code }) => {
        const filled = fillPlaceholders(code, placeholders);
        return commented(
          comment,
          "// ",
          block === "triggers" ? `${filled},` : `${name}: ${filled},`,
        );
      }),
    );
  updateFile(projectDir, "cloudflare.config.ts", (source) =>
    configBlock(
      configBlock(
        configBlock(
          source,
          "bindings",
          installed.flatMap((item) => item.bindings),
        ),
        "triggers",
        installed.flatMap((item) => item.triggers),
      ),
      "exports",
      installed.flatMap((item) => item.exports),
    ),
  );

  const env = installed.flatMap((item) => item.env);
  updateFile(projectDir, ".dev.vars.example", (source) =>
    replaceManagedBlock(
      source,
      "env",
      env.flatMap(({ name, comment }) => commented(comment, "# ", `${name}=`)),
    ),
  );
  // Local secrets: created once, never committed; a value already set stays.
  const devVarsPath = join(projectDir, ".dev.vars");
  const devVars = existsSync(devVarsPath) ? readFileSync(devVarsPath, "utf8") : "";
  const missing = env.filter(({ name }) => !new RegExp(`^${name}=`, "m").test(devVars));
  if (missing.length > 0) {
    const lines = missing.map(
      ({ name, localValue: preset }) =>
        `${name}=${preset === "" ? localValue(name, localEnv) : preset}`,
    );
    writeFileSync(
      devVarsPath,
      `${devVars}${devVars === "" || devVars.endsWith("\n") ? "" : "\n"}${lines.join("\n")}\n`,
    );
  }

  const components = installed.filter(
    ({ kind, isHidden }) => !isHidden && (kind === "component" || kind === "hook"),
  );
  const capabilities = installed.filter(({ kind }) => kind === "addon" || kind === "system");
  updateFile(projectDir, "CLAUDE.md", (source) =>
    replaceManagedBlock(source, "installed", [
      ...capabilities.map(
        ({ name, title, notes, description }) =>
          `- ${title} (\`${name}\`): ${notes === "" ? description : notes.replace(/^[a-z-]+: /, "")}`,
      ),
      `- Components: ${components.length === 0 ? "the core only; add more with vpx dashkit add <name>" : components.map(({ name }) => name).join(", ")}.`,
    ]),
  );

  const projectFiles = new Set(Object.keys(state.files));
  const generated = projectDesignSystemIndex(registry.designSystemIndex, projectFiles);
  const indexPath = join(projectDir, INDEX_PATH);
  const existing = existsSync(indexPath) ? readFileSync(indexPath, "utf8") : generated;
  writeProjectFile(
    projectDir,
    INDEX_PATH,
    mergeProjectLines(generated, existing, registry.designSystemIndex),
  );
}
