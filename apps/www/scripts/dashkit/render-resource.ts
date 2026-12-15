import { readFile, readdir } from "node:fs/promises";
import { join, relative } from "node:path";

/** Where the resource templates live: the reference resource (projects) with its names as «resource». */
export const TEMPLATES_DIR = "scripts/dashkit/templates";

const WORD = /^[a-z]+$/;

/** A resource's names: one lowercase word each, singular and plural ("invoice", "invoices"). */
export type ResourceNames = { singular: string; plural: string };

/**
 * Checks the names typed after `add resource`. One word keeps every name the generator writes
 * right (files, URLs, tables, types, copy); rename by hand afterwards if a longer one reads better.
 */
export function parseResourceNames(singular: string | undefined, plural?: string) {
  if (singular === undefined || !WORD.test(singular)) {
    throw new Error(
      "Name the resource with one lowercase word: vp run dashkit add resource invoice",
    );
  }
  const names = { singular, plural: plural ?? `${singular}s` };
  if (!WORD.test(names.plural) || names.plural === names.singular) {
    throw new Error(
      "Give a plural that differs from the name, as one lowercase word: --plural people",
    );
  }
  return names;
}

const capitalize = (word: string) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`;

/** A template with its names filled in; without a hotkey, the line that sets it goes. */
export function renderTemplate(template: string, names: ResourceNames, hotkey?: string) {
  const withHotkey =
    hotkey === undefined
      ? template.replaceAll(/^.*«HOTKEY».*\n/gm, "")
      : template.replaceAll("«HOTKEY»", hotkey);
  return withHotkey
    .replaceAll("«RESOURCES»", names.plural.toUpperCase())
    .replaceAll("«Resources»", capitalize(names.plural))
    .replaceAll("«resources»", names.plural)
    .replaceAll("«RESOURCE»", names.singular.toUpperCase())
    .replaceAll("«Resource»", capitalize(names.singular))
    .replaceAll("«resource»", names.singular);
}

/** Where a template's file goes in the project. */
export function renderPath(templatePath: string, names: ResourceNames) {
  return templatePath
    .replace(/\.tpl$/, "")
    .replaceAll("[resources]", names.plural)
    .replaceAll("[resource]", names.singular);
}

/** The first letter of the name free for "G then <letter>", or none when every one is taken. */
export function pickHotkey(names: ResourceNames, taken: ReadonlySet<string>) {
  return names.singular
    .toUpperCase()
    .split("")
    .find((letter) => letter !== "G" && !taken.has(letter));
}

async function listFiles(directory: string): Promise<Array<string>> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(directory, entry.name);
      return entry.isDirectory() ? listFiles(path) : Promise.resolve([path]);
    }),
  );
  return nested.flat();
}

/** Every file of a new resource: its path in the project, and its content. */
export async function renderResource(names: ResourceNames, hotkey?: string) {
  const root = join(TEMPLATES_DIR, "resource");
  const templates = await listFiles(root);
  return Promise.all(
    templates.map(async (template) => ({
      path: renderPath(relative(root, template), names),
      content: renderTemplate(await readFile(template, "utf8"), names, hotkey),
    })),
  );
}

/** The resource's Drizzle table, to append to src/shared/db/schema.ts. */
export async function renderTable(names: ResourceNames) {
  return renderTemplate(await readFile(join(TEMPLATES_DIR, "table.ts.tpl"), "utf8"), names);
}
