import { z } from "zod";

import catalogJson from "./site-catalog.gen.json";

const catalogItemSchema = z.object({
  name: z.string(),
  kind: z.enum(["component", "hook", "foundation", "system", "addon", "generator"]),
  title: z.string(),
  description: z.string(),
  needs: z.array(z.string()),
  packages: z.array(z.string()),
  bindings: z.array(z.string()),
  secrets: z.array(z.string()),
  events: z.array(z.string()),
  files: z.number(),
});

export type CatalogItem = z.infer<typeof catalogItemSchema>;
export type CatalogKind = CatalogItem["kind"];

/** What the registry offers, as `vp -C packages/dashkit run registry` last wrote it. */
export const SITE_CATALOG = z
  .object({ items: z.array(catalogItemSchema) })
  .parse(catalogJson).items;

/** The command that adds an item to a project. */
export const addCommand = (item: CatalogItem) =>
  item.kind === "generator"
    ? `vpx dashkit add ${item.name} <name>`
    : `vpx dashkit add ${item.name}`;
