import { createFileRoute, notFound } from "@tanstack/react-router";

import { dashkit } from "@/web/app/dashkit";
import { pageTitle } from "@/web/dashkit/navigation/page-title";
import { ApiError } from "@/web/dashkit/resources/api-error";
import { «Resource»Page, «resource»Query } from "@/web/features/«resources»";

export const Route = createFileRoute("/_app/«resources»/$«resource»Id")({
  staticData: { title: "«Resource»" },
  loader: async ({ context, params }) => {
    try {
      return await context.queryClient.ensureQueryData(«resource»Query(params.«resource»Id));
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        throw notFound();
      }
      throw error;
    }
  },
  head: ({ loaderData }) => ({ meta: [{ title: pageTitle(loaderData?.name, dashkit.name) }] }),
  component: «Resource»Page,
});
