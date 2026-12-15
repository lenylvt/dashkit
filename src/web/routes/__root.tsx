import type { QueryClient } from "@tanstack/react-query";
import { HeadContent, Outlet, createRootRouteWithContext } from "@tanstack/react-router";

import { AppCommandMenu } from "../app/app-command-menu";
import { dashkit } from "../app/dashkit";
import { NotFoundPage } from "../app/not-found-page";

/** What every route's loader receives: load server data with context.queryClient.ensureQueryData. */
export type RouterContext = { queryClient: QueryClient };

export const Route = createRootRouteWithContext<RouterContext>()({
  // The deepest page's title, then the product: "Invoices · DashKit". A record page's own head wins.
  head: ({ matches }) => {
    const title = matches.filter((match) => match.staticData.title !== undefined).at(-1)
      ?.staticData.title;
    return { meta: [{ title: title === undefined ? dashkit.name : `${title} · ${dashkit.name}` }] };
  },
  component: RootLayout,
  notFoundComponent: NotFoundPage,
});

function RootLayout() {
  return (
    <>
      <HeadContent />
      <Outlet />
      <AppCommandMenu />
    </>
  );
}
