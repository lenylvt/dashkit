import type { QueryClient } from "@tanstack/react-query";
import { HeadContent, createRootRouteWithContext } from "@tanstack/react-router";

import { AppCommandMenu } from "@/web/app/app-command-menu";
import { NotFoundPage } from "@/web/app/not-found-page";
import { pageTitle } from "@/web/dashkit/navigation/page-title";
import { DocsLayout } from "~/features/site";

export type RouterContext = { queryClient: QueryClient };

export const Route = createRootRouteWithContext<RouterContext>()({
  head: ({ matches }) => {
    const title = matches.filter((match) => match.staticData.title !== undefined).at(-1)
      ?.staticData.title;
    return { meta: [{ title: pageTitle(title, "DashKit") }] };
  },
  component: RootLayout,
  notFoundComponent: NotFoundPage,
});

function RootLayout() {
  return (
    <>
      <HeadContent />
      <DocsLayout />
      <AppCommandMenu />
    </>
  );
}
