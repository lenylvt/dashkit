import { createFileRoute, redirect } from "@tanstack/react-router";

import { SignUpPage, setupQuery } from "@/web/features/auth";

// Only while the workspace has no account: the first person signs up, the others are invited.
export const Route = createFileRoute("/sign-up")({
  staticData: { title: "Set up the workspace" },
  beforeLoad: async ({ context }) => {
    const setup = await context.queryClient.ensureQueryData(setupQuery);
    if (!setup.isWorkspaceEmpty) {
      throw redirect({ to: "/sign-in" });
    }
  },
  component: SignUpPage,
});
