import type { IconGlyph } from "@/web/design-system/primitives/icon";

/** What the whole dashboard is: its name, its mark and the order of its sidebar groups. */
export type DashKitConfig = {
  /** The product's name: the sidebar header and the end of every tab title. */
  name: string;
  /** The product's mark, from foundations/icons.ts. */
  icon: IconGlyph;
  /** Sidebar groups, top to bottom. A route names one of them in staticData.nav.group. */
  groups: ReadonlyArray<string>;
  /** Groups pinned to the bottom of the sidebar, such as "Account". */
  footerGroups?: ReadonlyArray<string>;
  /**
   * Where the command menu shows besides ⌘K: "sidebar" (the default) puts a search field at the top of
   * the sidebar that opens it; "shortcut-only" leaves ⌘K alone.
   */
  search?: "sidebar" | "shortcut-only";
};

/**
 * Filled in by the app (src/web/app/dashkit.ts) with its config's type, so a route can only name
 * a group that exists: a typo is a type error, not a missing sidebar item.
 */
// oxlint-disable-next-line typescript/no-empty-object-type -- declaration merging target, filled by the app
export interface DashKitRegister {}

type RegisteredConfig = DashKitRegister extends { config: infer Config } ? Config : DashKitConfig;

type GroupNames<Config> = Config extends { groups: ReadonlyArray<infer Group extends string> }
  ? Group
  : never;
type FooterNames<Config> = Config extends {
  footerGroups: ReadonlyArray<infer Group extends string>;
}
  ? Group
  : never;

/** A sidebar group the app declared. */
export type NavGroup = GroupNames<RegisteredConfig> | FooterNames<RegisteredConfig>;

/** Checks a config and keeps its literal group names, so routes are typed against them. */
export function defineDashKit<const Config extends DashKitConfig>(config: Config) {
  return config;
}
