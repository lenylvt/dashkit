import { useOptimisticMutation } from "@/web/dashkit/resources/use-optimistic-mutation";
import { readResponse } from "@/web/dashkit/resources/read-response";
import { api } from "@/web/lib/api";
import type { ProjectInput } from "@/shared/projects";

import { projectKeys } from "./project-queries";
import type { Project, ProjectsPage } from "./project-queries";

type ProjectUpdate = { id: string; patch: Partial<ProjectInput> };

/** Changes a project; its page and every list show the change at once. */
export function useUpdateProject() {
  return useOptimisticMutation({
    mutationFn: ({ id, patch }: ProjectUpdate) =>
      readResponse(api.api.projects[":id"].$patch({ param: { id }, json: patch })),
    queryKey: projectKeys.all,
    errorTitle: "Couldn’t save the project",
    optimistic: ({ id, patch }, queryClient) => {
      const apply = (project: Project) =>
        project.id === id ? { ...project, ...patch, updatedAt: new Date().toISOString() } : project;
      queryClient.setQueryData<Project>(
        projectKeys.detail(id),
        (project) => project && apply(project),
      );
      queryClient.setQueriesData<ProjectsPage>(
        { queryKey: projectKeys.lists },
        (page) => page && { ...page, items: page.items.map(apply) },
      );
    },
  });
}
