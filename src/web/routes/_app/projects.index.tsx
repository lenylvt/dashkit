import { createFileRoute, stripSearchParams } from "@tanstack/react-router";

import {
  PROJECTS_SEARCH_DEFAULTS,
  ProjectsPage,
  projectsQuery,
  projectsSearchSchema,
} from "@/web/features/projects";

export const Route = createFileRoute("/_app/projects/")({
  validateSearch: projectsSearchSchema,
  search: { middlewares: [stripSearchParams(PROJECTS_SEARCH_DEFAULTS)] },
  loaderDeps: ({ search: { new: _isCreating, ...listQuery } }) => listQuery,
  // Started, not awaited: a new page, sort or filter shows at once over the previous rows, and
  // the table's own skeleton covers the first load.
  loader: ({ context, deps }) => {
    void context.queryClient.prefetchQuery(projectsQuery(deps));
  },
  component: ProjectsPage,
});
