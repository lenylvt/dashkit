import { createFileRoute, notFound } from "@tanstack/react-router";

import { dashkit } from "@/web/app/dashkit";
import { pageTitle } from "@/web/dashkit/navigation/page-title";
import { ApiError } from "@/web/dashkit/resources/api-error";
import { ProjectPage, projectQuery } from "@/web/features/projects";

export const Route = createFileRoute("/_app/projects/$projectId")({
  staticData: { title: "Project" },
  loader: async ({ context, params }) => {
    try {
      return await context.queryClient.ensureQueryData(projectQuery(params.projectId));
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        throw notFound();
      }
      throw error;
    }
  },
  head: ({ loaderData }) => ({ meta: [{ title: pageTitle(loaderData?.name, dashkit.name) }] }),
  component: ProjectPage,
});
