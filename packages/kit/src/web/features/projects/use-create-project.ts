import { useOptimisticMutation } from "@/web/dashkit/resources/use-optimistic-mutation";
import { readResponse } from "@/web/dashkit/resources/read-response";
import { api } from "@/web/lib/api";
import type { ProjectInput } from "@/shared/projects";

import { projectKeys } from "./project-queries";
import type { Project, ProjectsPage } from "./project-queries";

/** Creates a project; it shows at the top of every list before the server answers. */
export function useCreateProject() {
  return useOptimisticMutation({
    mutationFn: (input: ProjectInput) => readResponse(api.api.projects.$post({ json: input })),
    queryKey: projectKeys.all,
    errorTitle: "Couldn’t create the project",
    optimistic: (input, queryClient) => {
      const now = new Date().toISOString();
      // A temporary id until the server's list replaces this row.
      const draft: Project = {
        ...input,
        id: `pending-${crypto.randomUUID()}`,
        createdBy: null,
        createdAt: now,
        updatedAt: now,
      };
      queryClient.setQueriesData<ProjectsPage>(
        { queryKey: projectKeys.lists },
        (page) => page && { items: [draft, ...page.items], total: page.total + 1 },
      );
    },
  });
}

/** Rows created at the click carry a temporary id: they can't be opened or changed yet. */
export function isPendingProject(project: Project) {
  return project.id.startsWith("pending-");
}
