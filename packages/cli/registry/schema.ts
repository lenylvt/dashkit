import { z } from "zod";

/**
 * What an item is: `core` (every project), `component` and `hook` (the design system),
 * `foundation` (a design-system helper other items pull in), `system` (DashKit's plumbing:
 * forms, data), `addon` (a server capability wired to Cloudflare), `generator` (templates the CLI
 * fills in, such as a resource).
 */
export const ITEM_KINDS = [
  "core",
  "component",
  "hook",
  "foundation",
  "system",
  "addon",
  "generator",
] as const;

/** A file an item writes; images and fonts travel as base64, everything else as text. */
export const registryFileSchema = z.object({
  path: z.string(),
  content: z.string(),
  encoding: z.enum(["utf8", "base64"]).optional(),
});

/**
 * One entry of the Worker in cloudflare.config.ts under its comment: a binding (`NAME: <code>,`), a
 * trigger (named `queue:jobs`, its code the whole object) or an exported class (`Name: <code>,`).
 */
export const bindingSchema = z.object({ name: z.string(), comment: z.string(), code: z.string() });

/** One line of .dev.vars.example, under its comment. */
export const envVarSchema = z.object({
  name: z.string(),
  comment: z.string(),
  /** What .dev.vars gets locally, such as a provider's test key; empty to generate or leave blank. */
  localValue: z.string(),
});

export const registryItemSchema = z.object({
  name: z.string().regex(/^[a-z][a-z0-9-]*$/),
  kind: z.enum(ITEM_KINDS),
  title: z.string(),
  description: z.string(),
  /** Pulled in by other items only; not listed. */
  isHidden: z.boolean(),
  files: z.array(registryFileSchema),
  /** Items this one needs, installed with it. */
  items: z.array(z.string()),
  dependencies: z.record(z.string(), z.string()),
  devDependencies: z.record(z.string(), z.string()),
  scripts: z.record(z.string(), z.string()),
  bindings: z.array(bindingSchema),
  /** Queue consumers, cron schedules and mail addresses that invoke the Worker. */
  triggers: z.array(bindingSchema),
  /** Durable Object and Workflow classes the Worker exports. */
  exports: z.array(bindingSchema),
  env: z.array(envVarSchema),
  /** What an agent must know once it is installed: one line in the project's CLAUDE.md. */
  notes: z.string(),
  /** Files of the core template it takes over (auth's guarded layout replaces the open one). */
  replaces: z.array(z.string()),
});

export const registrySchema = z.object({
  version: z.literal(1),
  items: z.array(registryItemSchema),
  /** Versions the workspace pins once (pnpm catalog), such as vite: a project pins them in its overrides. */
  catalog: z.record(z.string(), z.string()),
  /** The design system's full INDEX.md; a project gets the lines of what it has. */
  designSystemIndex: z.string(),
});

export type RegistryFile = z.infer<typeof registryFileSchema>;
export type RegistryItem = z.infer<typeof registryItemSchema>;
export type Registry = z.infer<typeof registrySchema>;
export type ItemKind = (typeof ITEM_KINDS)[number];
