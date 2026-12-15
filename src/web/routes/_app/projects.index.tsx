import { createFileRoute, stripSearchParams } from "@tanstack/react-router";

// Only the search schema and query come in here: route options sit in the entry chunk, and the
// feature's index would drag every projects file into it. The page itself loads with the route.
import { ProjectsPage } from "@/web/features/projects";
import { projectsQuery } from "@/web/features/projects/project-queries";
import {
  PROJECTS_SEARCH_DEFAULTS,
  projectsSearchSchema,
} from "@/web/features/projects/projects-search";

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
