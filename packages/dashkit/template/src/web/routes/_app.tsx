import { createFileRoute } from "@tanstack/react-router";

import { DashboardLayout } from "@/web/dashkit/navigation/dashboard-layout";

// Every page under routes/_app/ sits in the dashboard frame. `dashkit add auth` replaces this file
// with one that puts the frame behind sign-in.
export const Route = createFileRoute("/_app")({
  component: DashboardLayout,
});
