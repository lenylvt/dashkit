/* oxlint-disable max-lines -- one pass over the import graph: splitting it would scatter the ownership rules it checks */
import { readFileSync, readdirSync } from "node:fs";
import { join, matchesGlob, relative } from "node:path";
import { z } from "zod";

import {
  ADDONS,
  CORE_ROOTS,
  CORE_TOOLING,
  GENERATED,
  PROJECT_FILES,
  RESOURCE_SOURCE,
  KIT_ONLY,
  SYSTEMS,
} from "./catalog";
import { parseConfigSections } from "./config-sections";
import type { ItemKind, Registry, RegistryFile, RegistryItem } from "./schema";
import { importsOf, listSourceFiles, resolveImport } from "./source-graph";

/** Where the registry is read from: the kit, the site (for its catalog), the template, the git hooks. */
export type RegistrySources = {
  kit: string;
  site: string;
  template: string;
  gitHooks: string;
  workspace: string;
};

/** The `catalog:` block of pnpm-workspace.yaml: one `name: version` per indented line. */
export function readCatalog(workspaceYaml: string) {
  const catalog: Record<string, string> = {};
  let isInCatalog = false;
  for (const line of workspaceYaml.split("\n")) {
    if (/^\S/.test(line)) {
      isInCatalog = line.trim() === "catalog:";
      continue;
    }
    const entry = /^\s+["']?([^"':]+)["']?:\s*["']?([^"'\s]+)["']?\s*$/.exec(line);
    if (isInCatalog && entry?.[1] !== undefined && entry[2] !== undefined) {
      catalog[entry[1]] = entry[2];
    }
  }
  return catalog;
}

const packageManifestSchema = z.object({
  dependencies: z.record(z.string(), z.string()).optional(),
  devDependencies: z.record(z.string(), z.string()).optional(),
});

const CORE = "core";
const INDEX_PATH = "src/web/design-system/INDEX.md";
const DESIGN_SYSTEM =
  /^src\/web\/design-system\/(foundations|primitives|molecules)\/([^/]+?)(?:\.test)?\.(tsx?|css)$/;
const SYSTEM = /^src\/web\/dashkit\/([^/]+)\//;

const matchesAny = (path: string, globs: ReadonlyArray<string>) =>
  globs.some((glob) => matchesGlob(path, glob));

const isSystem = (folder: string): folder is keyof typeof SYSTEMS => Object.hasOwn(SYSTEMS, folder);

/** A file that belongs to a design-system or system piece: the item it makes, and its layer. */
function pieceOf(path: string) {
  const designSystem = DESIGN_SYSTEM.exec(path);
  if (designSystem?.[1] !== undefined && designSystem[2] !== undefined) {
    return { name: designSystem[2], layer: designSystem[1] };
  }
  const system = SYSTEM.exec(path)?.[1];
  return system !== undefined && isSystem(system) ? { name: system, layer: "system" } : undefined;
}

/** Comment lines, then `NAME: code,` (cloudflare.config.ts) or `NAME=` (.dev.vars.example). */
function parseCommented(source: string, comment: RegExp, entry: RegExp) {
  const entries = new Map<string, { comment: string; code: string }>();
  let lines: Array<string> = [];
  for (const line of source.split("\n")) {
    const commentLine = comment.exec(line)?.[1];
    if (commentLine !== undefined) {
      lines.push(commentLine);
      continue;
    }
    const match = entry.exec(line);
    if (match?.[1] !== undefined) {
      entries.set(match[1], { comment: lines.join("\n"), code: match[2] ?? "" });
    }
    lines = [];
  }
  return entries;
}

/** The INDEX.md line that describes a design-system file: its title and description. */
function describeFromIndex(index: string, path: string) {
  const modulePath = `@/${path.replace(/^src\//, "").replace(/\.(tsx?|css)$/, "")}`;
  const folder = modulePath.slice(0, modulePath.lastIndexOf("/") + 1);
  const fileName = path.slice(path.lastIndexOf("/") + 1).replace(/\.(tsx?)$/, "");
  const lines = index.split("\n").filter((line) => line.startsWith("- "));
  const line =
    lines.find((candidate) => candidate.includes(`\`${modulePath}\``)) ??
    lines.find(
      (candidate) =>
        candidate.includes(`\`${folder}\``) &&
        candidate.slice(0, candidate.indexOf(":")).includes(fileName),
    );
  if (line === undefined) {
    return undefined;
  }
  const colon = line.indexOf(": ");
  const description = line
    .slice(colon + 2)
    .replaceAll(/`@\/web\/[^`]+`/g, "")
    .trim();
  return {
    title: line.slice(2, colon),
    description: `${description.charAt(0).toUpperCase()}${description.slice(1)}`,
  };
}

/** Replaces the reference resource's names with the generator's placeholders. */
export function toResourceTemplate(content: string) {
  return content
    .replaceAll("PROJECTS", "«RESOURCES»")
    .replaceAll("Projects", "«Resources»")
    .replaceAll("projects", "«resources»")
    .replaceAll("PROJECT", "«RESOURCE»")
    .replaceAll("Project", "«Resource»")
    .replaceAll("project", "«resource»")
    .replace(/hotkey: "[A-Z]"/, 'hotkey: "«HOTKEY»"');
}

function listTemplate(root: string) {
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name !== ".DS_Store")
    .map((entry) => relative(root, join(entry.parentPath, entry.name)))
    .toSorted();
}

/** "_gitignore" → ".gitignore": a published package drops dotfiles like .gitignore. */
// Read as text these would be corrupted: they travel as base64.
const BINARY_EXTENSION = /\.(png|jpe?g|gif|webp|ico|woff2?|ttf|otf)$/i;

/** A template file as the registry carries it. */
function templateFile(root: string, path: string): RegistryFile {
  return BINARY_EXTENSION.test(path)
    ? { path, content: readFileSync(join(root, path)).toString("base64"), encoding: "base64" }
    : { path, content: readFileSync(join(root, path), "utf8") };
}

const templateTarget = (path: string) => path.replace(/(^|\/)_(gitignore)$/, "$1.$2");

/**
 * Turns packages/kit into the registry: every file goes to exactly one item (or is the kit's own),
 * an item's items and packages come from what its files import, and anything that does not hold
 * together (an unowned file, an import of a kit-only file, a package the kit does not list) is an error.
 */
export function buildRegistry(sources: RegistrySources): Registry {
  const read = (path: string) => readFileSync(join(sources.kit, path), "utf8");
  const files = listSourceFiles(sources.kit);
  const fileSet = new Set(files);
  const errors: Array<string> = [];
  const owners = new Map<string, string>();
  const siteOnly = new Set(files.filter((path) => matchesAny(path, KIT_ONLY)));
  // Imports of these are fine: the project has its own.
  const external = new Set(
    files.filter((path) => matchesAny(path, [...GENERATED, ...PROJECT_FILES])),
  );
  const index = read(INDEX_PATH);

  // Add-ons claim their files first; then each design-system file or system folder is a piece.
  for (const [name, addon] of Object.entries(ADDONS)) {
    for (const path of files.filter((candidate) => matchesAny(candidate, addon.files))) {
      if (owners.has(path)) {
        errors.push(`${path} is claimed by both ${owners.get(path)} and ${name}`);
      }
      owners.set(path, name);
    }
  }
  const pieces = new Map<string, { layer: string; files: Array<string> }>();
  const pieceNames = new Map<string, string>();
  for (const path of files) {
    const piece = pieceOf(path);
    if (piece === undefined || siteOnly.has(path) || owners.has(path)) {
      continue;
    }
    // A foundation shares its name with the component built on it (chip): suffix it.
    const clash =
      piece.layer === "foundations" &&
      files.some(
        (other) =>
          other !== path &&
          pieceOf(other)?.name === piece.name &&
          pieceOf(other)?.layer !== "foundations",
      );
    const name = clash ? `${piece.name}-style` : piece.name;
    pieceNames.set(path, name);
    const entry = pieces.get(name) ?? { layer: piece.layer, files: [] };
    entry.files.push(path);
    pieces.set(name, entry);
    owners.set(path, name);
  }

  const localImports = (path: string) =>
    path.endsWith(".ts") || path.endsWith(".tsx") || path.endsWith(".css")
      ? importsOf(path, read(path)).map((specifier) => resolveImport(path, specifier, fileSet))
      : [];

  // The core: its roots and every piece they reach.
  const queue = files.filter(
    (path) =>
      !siteOnly.has(path) &&
      !external.has(path) &&
      !owners.has(path) &&
      matchesAny(path, CORE_ROOTS),
  );
  for (const path of queue) {
    owners.set(path, CORE);
  }
  while (queue.length > 0) {
    const path = queue.pop() ?? "";
    for (const target of localImports(path)) {
      if (target.kind !== "file" || external.has(target.path)) {
        continue;
      }
      const owner = owners.get(target.path);
      if (siteOnly.has(target.path)) {
        errors.push(`the core file ${path} imports ${target.path}, which never ships`);
      } else if (owner !== undefined && pieces.has(owner)) {
        for (const pieceFile of pieces.get(owner)?.files ?? []) {
          owners.set(pieceFile, CORE);
          queue.push(pieceFile);
        }
        pieces.delete(owner);
      } else if (owner !== undefined && owner !== CORE) {
        errors.push(`the core file ${path} imports ${target.path}, which belongs to ${owner}`);
      } else if (owner === undefined) {
        errors.push(`the core file ${path} imports ${target.path}, which no item owns`);
      }
    }
  }
  for (const path of files) {
    if (!siteOnly.has(path) && !external.has(path) && !owners.has(path)) {
      errors.push(`${path} belongs to no item: add it to an add-on, the core roots or KIT_ONLY`);
    }
  }

  // Packages, with the version and the list (dependencies or devDependencies) the kit gives them.
  const manifest = packageManifestSchema.parse(JSON.parse(read("package.json")));
  const catalog = readCatalog(readFileSync(sources.workspace, "utf8"));
  const packageEntry = (name: string) => {
    const listed = manifest.dependencies?.[name] ?? manifest.devDependencies?.[name];
    // A project has no catalog: it gets the version the workspace pins.
    const version = listed === "catalog:" ? catalog[name] : listed;
    return version === undefined
      ? undefined
      : { version, isDev: manifest.dependencies?.[name] === undefined };
  };

  const dependenciesOf = (
    name: string,
    itemFiles: ReadonlyArray<string>,
    tooling: ReadonlyArray<string>,
    internal: ReadonlySet<string> = new Set(),
  ) => {
    const items = new Set<string>();
    const dependencies: Record<string, string> = {};
    const devDependencies: Record<string, string> = {};
    const addPackage = (packageName: string, from: string) => {
      // A package that ships no types needs its DefinitelyTyped twin, or the project fails tsc.
      const typesName = `@types/${packageName.startsWith("@") ? packageName.slice(1).replace("/", "__") : packageName}`;
      const types = packageEntry(typesName);
      if (types !== undefined) {
        devDependencies[typesName] = types.version;
      }
      const entry = packageEntry(packageName);
      if (entry === undefined) {
        // Types with no runtime package (geojson, topojson-specification) are imported by their own name.
        if (types === undefined) {
          errors.push(
            `${from} imports ${packageName}, which packages/kit/package.json does not list`,
          );
        }
        return;
      }
      (entry.isDev ? devDependencies : dependencies)[packageName] = entry.version;
    };
    for (const path of itemFiles) {
      for (const target of localImports(path)) {
        if (target.kind === "missing") {
          errors.push(`${path} imports ${target.specifier}, which does not exist`);
        } else if (target.kind === "package") {
          addPackage(target.name, path);
        } else if (
          target.kind === "file" &&
          !internal.has(target.path) &&
          !external.has(target.path)
        ) {
          const owner = owners.get(target.path);
          if (siteOnly.has(target.path)) {
            errors.push(`${path} (${name}) imports ${target.path}, which never ships`);
          } else if (owner !== undefined && owner !== CORE && owner !== name) {
            items.add(owner);
          }
        }
      }
    }
    for (const packageName of tooling) {
      addPackage(packageName, name);
    }
    return { items: [...items].toSorted(), dependencies, devDependencies };
  };

  const filesOf = (owner: string) => files.filter((path) => owners.get(path) === owner);
  const contentOf = (paths: ReadonlyArray<string>): Array<RegistryFile> =>
    paths.map((path) => ({ path, content: read(path) }));
  const base = {
    scripts: {},
    bindings: [],
    triggers: [],
    exports: [],
    env: [],
    notes: "",
    replaces: [],
  };

  const config = parseConfigSections(read("cloudflare.config.ts"));
  const secrets = parseCommented(read(".dev.vars.example"), /^# ?(.*)$/, /^([A-Z][A-Z0-9_]*)=/);

  const templateFiles = listTemplate(sources.template).map((path) => ({
    ...templateFile(sources.template, path),
    path: templateTarget(path),
  }));
  const gitHooks = ["pre-commit", "commit-msg"].map((hook) => ({
    path: `.vite-hooks/${hook}`,
    content: readFileSync(join(sources.gitHooks, hook), "utf8"),
  }));
  const coreFiles = filesOf(CORE);
  for (const templateFile of templateFiles) {
    if (coreFiles.includes(templateFile.path)) {
      errors.push(
        `template/${templateFile.path} and packages/kit/${templateFile.path} are both core: keep one`,
      );
    }
  }

  const items: Array<RegistryItem> = [
    {
      ...base,
      name: CORE,
      kind: "core",
      title: "Core",
      description:
        "Config, design system foundations, the app shell and its automatic navigation, the agent setup.",
      isHidden: false,
      files: [...contentOf(coreFiles), ...templateFiles, ...gitHooks],
      ...dependenciesOf(CORE, coreFiles, CORE_TOOLING),
    },
  ];

  for (const [name, piece] of pieces) {
    const subject = piece.files.find((path) => !path.includes(".test.")) ?? piece.files[0] ?? "";
    const system = piece.layer === "system" && isSystem(name) ? SYSTEMS[name] : undefined;
    const described = system ?? describeFromIndex(index, subject);
    const kind: ItemKind =
      piece.layer === "system"
        ? "system"
        : piece.layer === "foundations"
          ? name.startsWith("use-")
            ? "hook"
            : "foundation"
          : "component";
    items.push({
      ...base,
      name,
      kind,
      title: described?.title ?? name,
      description: described?.description ?? "",
      isHidden: kind === "foundation" || described === undefined,
      files: contentOf(piece.files.toSorted()),
      ...dependenciesOf(name, piece.files, []),
    });
  }

  for (const [name, addon] of Object.entries(ADDONS)) {
    const addonFiles = filesOf(name);
    const computed = dependenciesOf(name, addonFiles, addon.tooling ?? []);
    const fromConfig = (
      section: "env" | "triggers" | "exports",
      names: ReadonlyArray<string> | undefined,
    ) =>
      (names ?? []).map((entryName) => {
        const entry = config[section].get(entryName);
        if (entry === undefined) {
          errors.push(
            `${name} names ${entryName}, which the ${section} of packages/kit/cloudflare.config.ts does not declare`,
          );
        }
        return {
          name: entryName,
          comment: entry?.comment ?? "",
          code: (entry?.code ?? "")
            .replaceAll('"dashkit-', '"{{name}}-')
            // The kit's sender; a project sets its own onboarded domain.
            .replaceAll("@dashkit.dev", "@example.com"),
        };
      });
    const bindings = fromConfig("env", addon.bindings);
    const env = (addon.env ?? []).map((variable) => {
      const entry = secrets.get(variable);
      if (entry === undefined) {
        errors.push(
          `${name} names the secret ${variable}, which packages/kit/.dev.vars.example does not list`,
        );
      }
      return {
        name: variable,
        comment: entry?.comment ?? "",
        localValue: addon.localEnv?.[variable] ?? "",
      };
    });
    items.push({
      name,
      kind: "addon",
      title: addon.title,
      description: addon.description,
      isHidden: false,
      files: contentOf(addonFiles),
      ...computed,
      items: [...new Set([...computed.items, ...(addon.items ?? [])])].toSorted(),
      scripts: addon.scripts ?? {},
      bindings,
      triggers: fromConfig("triggers", addon.triggers),
      exports: fromConfig("exports", addon.exports),
      env,
      notes: addon.notes,
      replaces: [...(addon.replaces ?? [])],
    });
  }

  // The resource generator: the projects resource with its names as placeholders.
  const resourceFiles = files.filter((path) => matchesAny(path, RESOURCE_SOURCE));
  const resource = dependenciesOf("resource", resourceFiles, [], new Set(resourceFiles));
  items.push({
    ...base,
    name: "resource",
    kind: "generator",
    title: "Resource",
    description:
      "dashkit add resource <name>: a table, an API with tests, a list page (search, filters, sort and pages in the URL) and a record page, with optimistic create, edit and delete with Undo.",
    isHidden: false,
    files: resourceFiles.map((path) => ({
      path: path.replaceAll("projects", "[resources]").replaceAll("project", "[resource]"),
      content: toResourceTemplate(read(path)),
    })),
    ...resource,
    items: [...new Set([...resource.items, "auth", "db", "rate-limit"])].toSorted(),
  });

  if (errors.length > 0) {
    throw new Error(`The registry does not hold together:\n- ${[...new Set(errors)].join("\n- ")}`);
  }
  return {
    version: 1,
    catalog,
    items: items.toSorted((first, second) => first.name.localeCompare(second.name)),
    designSystemIndex: index,
  };
}
