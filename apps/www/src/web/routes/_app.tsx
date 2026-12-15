import { createFileRoute, redirect } from "@tanstack/react-router";

import { DashboardLayout } from "@/web/dashkit/navigation/dashboard-layout";
import { sessionQuery } from "@/web/features/auth";

// Every page under routes/_app/ sits in the dashboard frame, behind sign-in; sign-in itself does not.
export const Route = createFileRoute("/_app")({
  beforeLoad: async ({ context, location }) => {
    const session = await context.queryClient.ensureQueryData(sessionQuery);
    if (!session) {
      throw redirect({ to: "/sign-in", search: { redirect: location.href } });
    }
    return { user: session.user };
  },
  component: DashboardLayout,
});
