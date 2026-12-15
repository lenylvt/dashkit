import { useOptimisticMutation } from "@/web/dashkit/resources/use-optimistic-mutation";
import { readResponse } from "@/web/dashkit/resources/read-response";
import { api } from "@/web/lib/api";

import { projectKeys } from "./project-queries";
import type { Project, ProjectsPage } from "./project-queries";

/** Brings a deleted project back: the Undo of a delete. */
export function useRestoreProject() {
  return useOptimisticMutation({
    mutationFn: (project: Project) =>
      readResponse(api.api.projects[":id"].restore.$post({ param: { id: project.id } })),
    queryKey: projectKeys.all,
    errorTitle: "Couldn’t bring the project back",
    optimistic: (project, queryClient) => {
      queryClient.setQueriesData<ProjectsPage>(
        { queryKey: projectKeys.lists },
        (page) => page && { items: [project, ...page.items], total: page.total + 1 },
      );
    },
  });
}
