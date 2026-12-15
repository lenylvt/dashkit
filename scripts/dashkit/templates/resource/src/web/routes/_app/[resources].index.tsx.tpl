import { createFileRoute, stripSearchParams } from "@tanstack/react-router";

import {
  «RESOURCES»_SEARCH_DEFAULTS,
  «Resources»Page,
  «resources»Query,
  «resources»SearchSchema,
} from "@/web/features/«resources»";

export const Route = createFileRoute("/_app/«resources»/")({
  validateSearch: «resources»SearchSchema,
  search: { middlewares: [stripSearchParams(«RESOURCES»_SEARCH_DEFAULTS)] },
  loaderDeps: ({ search: { new: _isCreating, ...listQuery } }) => listQuery,
  // Started, not awaited: a new page, sort or filter shows at once over the previous rows, and
  // the table's own skeleton covers the first load.
  loader: ({ context, deps }) => {
    void context.queryClient.prefetchQuery(«resources»Query(deps));
  },
  component: «Resources»Page,
});
