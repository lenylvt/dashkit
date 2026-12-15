import { Buffer } from "node:buffer";
import { randomBytes } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { z } from "zod";

import type { Registry, RegistryItem } from "../registry/schema";
import { mergeProjectLines, projectDesignSystemIndex } from "./design-system-index";
import { hasManagedBlock, replaceManagedBlock } from "./managed-block";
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

/** Every file an install changes, with its new content: nothing touches the disk until it is whole. */
type Plan = Map<string, string>;

/** Paths whose content is base64 (images, fonts): compared and written as bytes. */
type BinaryPaths = ReadonlySet<string>;

function writeProjectFile(projectDir: string, path: string, content: string, binary: BinaryPaths) {
  const target = join(projectDir, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, binary.has(path) ? Buffer.from(content, "base64") : content);
  // Git hooks, Claude Code hooks and shell scripts are run.
  if (content.startsWith("#!")) {
    chmodSync(target, 0o755);
  }
}

/**
 * Plans the items' files and the files the CLI shares with you (package.json, the marked blocks,
 * .dev.vars, INDEX.md), checks all of it, then writes. A file you changed since dashkit wrote it,
 * or a shared file missing a marker it needs, stops everything before anything is written, so a
 * failed add leaves the project as it was.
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
  const itemFiles = new Map<string, string>();
  const binary = new Set<string>();
  // A generator's files are templates the CLI renders under another name (add resource).
  for (const item of items.filter(({ kind }) => kind !== "generator")) {
    for (const file of item.files) {
      if (file.encoding === "base64") {
        binary.add(file.path);
        itemFiles.set(file.path, file.content);
      } else {
        binary.delete(file.path);
        itemFiles.set(file.path, fillPlaceholders(file.content, placeholders));
      }
    }
  }

  const plan: Plan = new Map();
  const conflicts: Array<string> = [];
  for (const [path, content] of itemFiles) {
    const current = readIfExists(projectDir, path, binary.has(path));
    if (current === content) {
      continue;
    }
    if (current === undefined || shouldOverwrite || state.files[path] === hashContent(current)) {
      plan.set(path, content);
    } else {
      conflicts.push(path);
    }
  }
  if (conflicts.length > 0) {
    throw new Error(
      `These files changed since dashkit wrote them, so nothing was installed:\n  ${conflicts.join("\n  ")}\nCommit or move your changes, then run again with --overwrite.`,
    );
  }
  const written = [...plan.keys()];

  const nextState: ProjectState = {
    ...state,
    items: [...new Set([...state.items, ...items.map(({ name }) => name)])],
    files: {
      ...state.files,
      ...Object.fromEntries([...itemFiles].map(([path, content]) => [path, hashContent(content)])),
    },
  };
  planSharedFiles({ projectDir, registry, state: nextState, placeholders, localEnv, plan });

  for (const [path, content] of plan) {
    writeProjectFile(projectDir, path, content, binary);
  }
  return { state: nextState, written, changesPackages: plan.has("package.json") };
}

function readIfExists(projectDir: string, path: string, isBinary = false) {
  const target = join(projectDir, path);
  if (!existsSync(target)) {
    return undefined;
  }
  return isBinary ? readFileSync(target).toString("base64") : readFileSync(target, "utf8");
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

// A block with nothing to say leaves a file without its markers alone: a component never needs
// the env or bindings markers of an app that removed them.
const block = (source: string, name: string, lines: ReadonlyArray<string>) =>
  lines.length === 0 && !hasManagedBlock(source, name)
    ? source
    : replaceManagedBlock(source, name, lines);

type SharedInput = {
  projectDir: string;
  registry: Registry;
  state: ProjectState;
  placeholders: Placeholders;
  localEnv: Record<string, string>;
  plan: Plan;
};

/** Everything the installed items say about files they share: rewritten whole each time, so it stays true. */
function planSharedFiles({
  projectDir,
  registry,
  state,
  placeholders,
  localEnv,
  plan,
}: SharedInput) {
  const installed = state.items.map((name) => findItem(registry, name));
  // The latest content of a file: planned earlier in this install, or on disk.
  const current = (path: string) => plan.get(path) ?? readIfExists(projectDir, path);
  const update = (path: string, change: (source: string) => string) => {
    const source = current(path);
    if (source === undefined) {
      return;
    }
    const next = change(source);
    if (next !== source) {
      plan.set(path, next);
    }
  };

  update("package.json", (source) => {
    const manifest = packageJsonSchema.parse(JSON.parse(source));
    // What the project already says wins: a version you bumped or a script you rewrote stays.
    const merged = (key: "dependencies" | "devDependencies" | "scripts") =>
      sortKeys(
        Object.fromEntries([
          ...installed.flatMap((item) => Object.entries(item[key])),
          ...Object.entries(manifest[key] ?? {}),
        ]),
      );
    const next = {
      scripts: merged("scripts"),
      dependencies: merged("dependencies"),
      devDependencies: merged("devDependencies"),
    };
    // Same entries in another order is no change: the file and its key order stay as you keep them.
    const MANAGED_KEYS = ["scripts", "dependencies", "devDependencies"] as const;
    const isSame = MANAGED_KEYS.every((key) =>
      isDeepStrictEqual(sortKeys(manifest[key] ?? {}), next[key]),
    );
    return isSame ? source : `${JSON.stringify({ ...manifest, ...next }, null, 2)}\n`;
  });

  const configBlock = (
    source: string,
    name: "bindings" | "triggers" | "exports",
    entries: ReadonlyArray<{ name: string; comment: string; code: string }>,
  ) =>
    block(
      source,
      name,
      entries.flatMap(({ name: entry, comment, code }) => {
        const filled = fillPlaceholders(code, placeholders);
        return commented(
          comment,
          "// ",
          name === "triggers" ? `${filled},` : `${entry}: ${filled},`,
        );
      }),
    );
  update("cloudflare.config.ts", (source) =>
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
  update(".dev.vars.example", (source) =>
    block(
      source,
      "env",
      env.flatMap(({ name, comment }) => commented(comment, "# ", `${name}=`)),
    ),
  );
  // Local secrets: created once, never committed; a value already set stays.
  const devVars = current(".dev.vars") ?? "";
  const missing = env.filter(({ name }) => !new RegExp(`^${name}=`, "m").test(devVars));
  if (missing.length > 0) {
    const lines = missing.map(
      ({ name, localValue: preset }) =>
        `${name}=${preset === "" ? localValue(name, localEnv) : preset}`,
    );
    plan.set(
      ".dev.vars",
      `${devVars}${devVars === "" || devVars.endsWith("\n") ? "" : "\n"}${lines.join("\n")}\n`,
    );
  }

  const components = installed.filter(
    ({ kind, isHidden }) => !isHidden && (kind === "component" || kind === "hook"),
  );
  const capabilities = installed.filter(({ kind }) => kind === "addon" || kind === "system");
  update("CLAUDE.md", (source) =>
    block(source, "installed", [
      ...capabilities.map(
        ({ name, title, notes, description }) =>
          `- ${title} (\`${name}\`): ${notes === "" ? description : notes.replace(/^[a-z-]+: /, "")}`,
      ),
      `- Components: ${components.length === 0 ? "the core only; add more with vpx dashkit add <name>" : components.map(({ name }) => name).join(", ")}.`,
    ]),
  );

  const generated = projectDesignSystemIndex(
    registry.designSystemIndex,
    new Set(Object.keys(state.files)),
  );
  const index = mergeProjectLines(
    generated,
    current(INDEX_PATH) ?? generated,
    registry.designSystemIndex,
  );
  if (index !== current(INDEX_PATH)) {
    plan.set(INDEX_PATH, index);
  }
}
