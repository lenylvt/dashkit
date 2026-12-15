import { useToast } from "@/web/design-system/primitives/toast";
import { useOptimisticMutation } from "@/web/dashkit/resources/use-optimistic-mutation";
import { expectSuccess } from "@/web/dashkit/resources/read-response";
import { api } from "@/web/lib/api";

import { projectKeys } from "./project-queries";
import type { Project, ProjectsPage } from "./project-queries";
import { useRestoreProject } from "./use-restore-project";

/** Deletes a project at once, then offers Undo in a toast instead of asking first. */
export function useDeleteProject() {
  const toast = useToast();
  const restoreProject = useRestoreProject();

  return useOptimisticMutation({
    mutationFn: (project: Project) =>
      expectSuccess(api.api.projects[":id"].$delete({ param: { id: project.id } })),
    queryKey: projectKeys.all,
    errorTitle: "Couldn’t delete the project",
    optimistic: (project, queryClient) => {
      queryClient.setQueriesData<ProjectsPage>(
        { queryKey: projectKeys.lists },
        (page) =>
          page && {
            items: page.items.filter((item) => item.id !== project.id),
            total: page.total - 1,
          },
      );
    },
    onSuccess: (_result, project) => {
      toast.show({
        title: `Deleted “${project.name}”`,
        type: "success",
        action: { label: "Undo", onClick: () => restoreProject.mutate(project) },
      });
    },
  });
}
