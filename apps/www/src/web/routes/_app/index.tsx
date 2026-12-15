import { createFileRoute } from "@tanstack/react-router";

import { DashboardIcon } from "@/web/design-system/foundations/icons";
import { OverviewPage } from "@/web/features/overview";
import { projectSummaryQuery } from "@/web/features/projects/project-queries";

export const Route = createFileRoute("/_app/")({
  staticData: {
    title: "Overview",
    nav: { group: "Workspace", icon: DashboardIcon, hotkey: "O", order: -1 },
  },
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(projectSummaryQuery);
  },
  component: OverviewPage,
});
