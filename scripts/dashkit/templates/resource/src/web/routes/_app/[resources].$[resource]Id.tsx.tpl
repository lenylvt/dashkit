import { createFileRoute, notFound } from "@tanstack/react-router";

import { dashkit } from "@/web/app/dashkit";
import { pageTitle } from "@/web/dashkit/navigation/page-title";
import { ApiError } from "@/web/dashkit/resources/api-error";
// The query from its own file: the feature's index would pull every «resources» file into the entry.
import { «Resource»Page } from "@/web/features/«resources»";
import { «resource»Query } from "@/web/features/«resources»/«resource»-queries";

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
