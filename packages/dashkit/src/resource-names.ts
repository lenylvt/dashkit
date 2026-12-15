import type { RegistryFile } from "../registry/schema";

const WORD = /^[a-z]+$/;

/** A resource's names: one lowercase word each, singular and plural ("invoice", "invoices"). */
export type ResourceNames = { singular: string; plural: string };

/**
 * Checks the names typed after `add resource`. One word keeps every name the generator writes
 * right (files, URLs, tables, types, copy); rename by hand afterwards if a longer one reads better.
 */
export function parseResourceNames(singular: string | undefined, plural?: string) {
  if (singular === undefined || !WORD.test(singular)) {
    throw new Error("Name the resource with one lowercase word: dashkit add resource invoice");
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

/** Every file of a new resource, from the generator's templates: its path in the project, and its content. */
export function renderResource(
  templates: ReadonlyArray<RegistryFile>,
  names: ResourceNames,
  hotkey?: string,
) {
  return templates.map((template) => ({
    path: renderPath(template.path, names),
    content: renderTemplate(template.content, names, hotkey),
  }));
}
