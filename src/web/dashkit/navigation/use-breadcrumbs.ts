import { useMatches } from "@tanstack/react-router";
import type { MakeRouteMatchUnion } from "@tanstack/react-router";

import { ownTitle } from "./page-title";

type Crumb = { title: string; path: string };

// A record route's head title comes from its data ("Invoice 1042 · DashKit"); it beats staticData's.
function headTitle(meta: MakeRouteMatchUnion["meta"]) {
  for (const entry of meta ?? []) {
    if (entry && "title" in entry && typeof entry.title === "string") {
      return ownTitle(entry.title);
    }
  }
  return undefined;
}

const normalize = (path: string) =>
  path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;

/** Where the current page sits: one step per matched route that has a title, the page last. */
export function useBreadcrumbs() {
  const matches = useMatches();
  const crumbs: Array<Crumb> = [];

  for (const match of matches) {
    const fallback = match.staticData.title;
    if (fallback === undefined) {
      continue;
    }
    const crumb = { title: headTitle(match.meta) ?? fallback, path: normalize(match.pathname) };
    // A layout and its index route share a path: the deeper one names it.
    if (crumbs.at(-1)?.path === crumb.path) {
      crumbs.pop();
    }
    crumbs.push(crumb);
  }

  return crumbs;
}
