import type { StaticDataRouteOption } from "@tanstack/react-router";

import type { NavAction, NavLetter } from "./route-meta";
import type { IconGlyph } from "@/web/design-system/primitives/icon";

/** The parts of a router route the navigation reads. */
type RouteLike = { fullPath: string; options: { staticData?: StaticDataRouteOption } };

export type NavItem = {
  path: string;
  label: string;
  icon: IconGlyph;
  hotkey?: NavLetter;
  actions: ReadonlyArray<NavAction>;
};

export type NavSection = { label: string; items: ReadonlyArray<NavItem> };

// A path with a parameter ("/invoices/$id") is a record, not a place in the navigation.
const hasParams = (path: string) => path.includes("$");

// Index routes end in "/"; their layout has the same path without it.
const normalize = (path: string) =>
  path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;

/**
 * Builds the sidebar from the routes' staticData: one section per group, in the config's order,
 * items by their order then label. Routes without nav, or with parameters, are left out.
 */
export function collectNavigation(routes: Iterable<RouteLike>, groups: ReadonlyArray<string>) {
  const byGroup = new Map<string, Array<NavItem & { order: number }>>();
  const seen = new Set<string>();

  for (const route of routes) {
    const meta = route.options.staticData;
    const path = normalize(route.fullPath);
    if (!meta?.nav || hasParams(path) || seen.has(path)) {
      continue;
    }
    seen.add(path);
    const items = byGroup.get(meta.nav.group) ?? [];
    items.push({
      path,
      label: meta.nav.label ?? meta.title ?? path,
      icon: meta.nav.icon,
      hotkey: meta.nav.hotkey,
      actions: meta.nav.actions ?? [],
      order: meta.nav.order ?? 0,
    });
    byGroup.set(meta.nav.group, items);
  }

  return groups.flatMap((label): Array<NavSection> => {
    const items = byGroup.get(label);
    if (!items) {
      return [];
    }
    const sorted = items.sort(
      (first, second) => first.order - second.order || first.label.localeCompare(second.label),
    );
    return [{ label, items: sorted.map(({ order: _order, ...item }) => item) }];
  });
}

/** Two pages with the same "G then <letter>" shortcut: the second would never fire. */
export function findHotkeyClashes(sections: ReadonlyArray<NavSection>) {
  const owners = new Map<string, Array<string>>();
  for (const item of sections.flatMap((section) => section.items)) {
    if (item.hotkey) {
      owners.set(item.hotkey, [...(owners.get(item.hotkey) ?? []), item.path]);
    }
  }
  return [...owners].filter(([, paths]) => paths.length > 1);
}

/** Pages listed in the navigation with no title: their sidebar item would show the bare path. */
export function findUntitledPages(routes: Iterable<RouteLike>) {
  return [...routes].flatMap((route) =>
    route.options.staticData?.nav && route.options.staticData.title === undefined
      ? [route.fullPath]
      : [],
  );
}
