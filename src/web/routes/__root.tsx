import type { QueryClient } from "@tanstack/react-query";
import { HeadContent, Outlet, createRootRouteWithContext } from "@tanstack/react-router";

import { AppCommandMenu } from "../app/app-command-menu";
import { NotFoundPage } from "../app/not-found-page";

/** What every route's loader receives: load server data with context.queryClient.ensureQueryData. */
export type RouterContext = { queryClient: QueryClient };

export const Route = createRootRouteWithContext<RouterContext>()({
  // Each route sets its own title; this one covers any that forgets.
  head: () => ({ meta: [{ title: "App" }] }),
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
