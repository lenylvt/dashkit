import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { expect, test } from "vite-plus/test";

import {
  collectNavigation,
  findHotkeyClashes,
  findUntitledPages,
} from "../dashkit/navigation/collect-navigation";
import { routeTree } from "../route-tree.gen";
import { dashkit } from "./dashkit";

// The real route tree: a page added with a clashing shortcut or no title fails here, not in use.
const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
const routes = Object.values(router.routesById);
const sections = collectNavigation(routes, [...dashkit.groups, ...dashkit.footerGroups]);

test("no two pages share a “G then <letter>” shortcut", () => {
  expect(findHotkeyClashes(sections)).toEqual([]);
});

test("every page in the navigation has a title", () => {
  expect(findUntitledPages(routes)).toEqual([]);
});

test("every sidebar group has at least one page", () => {
  const filled = new Set(sections.map((section) => section.label));
  expect(
    [...dashkit.groups, ...dashkit.footerGroups].filter((group) => !filled.has(group)),
  ).toEqual([]);
});
