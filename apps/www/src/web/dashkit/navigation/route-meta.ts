import type { IconGlyph } from "@/web/design-system/primitives/icon";

import type { NavGroup } from "../dashkit-config";

/** A letter for a "G then <letter>" shortcut. */
export type NavLetter =
  | "A"
  | "B"
  | "C"
  | "D"
  | "E"
  | "F"
  | "H"
  | "I"
  | "J"
  | "K"
  | "L"
  | "M"
  | "N"
  | "O"
  | "P"
  | "Q"
  | "R"
  | "S"
  | "T"
  | "U"
  | "V"
  | "W"
  | "X"
  | "Y"
  | "Z";

/** A shortcut to something the page does, listed in the command menu: opens the page with this search. */
export type NavAction = {
  id: string;
  label: string;
  icon?: IconGlyph;
  /** Search params the page reads to start the action, such as { create: true }. */
  search: Record<string, string | number | boolean>;
};

/** Where a page sits in the navigation. */
export type NavEntry = {
  group: NavGroup;
  icon: IconGlyph;
  /** Defaults to the page's title. */
  label?: string;
  /** Position in its group, lowest first; ties sort by label. */
  order?: number;
  /** Adds "G then <letter>" and shows it in the command menu. G itself starts every sequence. */
  hotkey?: NavLetter;
  actions?: ReadonlyArray<NavAction>;
};

declare module "@tanstack/react-router" {
  interface StaticDataRouteOption {
    /** The page's name: its heading, its breadcrumb step and its tab title. */
    title?: string;
    /** Lists the page in the sidebar, the phone's menu and the command menu. */
    nav?: NavEntry;
  }
}
