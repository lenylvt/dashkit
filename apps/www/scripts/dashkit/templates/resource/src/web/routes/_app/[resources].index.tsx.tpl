import { createFileRoute, stripSearchParams } from "@tanstack/react-router";

// Only the search schema and query come in here: route options sit in the entry chunk, and the
// feature's index would drag every «resources» file into it. The page itself loads with the route.
import { «Resources»Page } from "@/web/features/«resources»";
import { «resources»Query } from "@/web/features/«resources»/«resource»-queries";
import {
  «RESOURCES»_SEARCH_DEFAULTS,
  «resources»SearchSchema,
} from "@/web/features/«resources»/«resources»-search";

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
