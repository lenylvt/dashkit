import { createFileRoute } from "@tanstack/react-router";

import { DashboardLayout } from "@/web/dashkit/navigation/dashboard-layout";

// Every page under routes/_app/ sits in the dashboard frame; pages outside it (sign in) do not.
export const Route = createFileRoute("/_app")({
  component: DashboardLayout,
});
