import { createFileRoute, redirect } from "@tanstack/react-router";

import { SignInPage, sessionQuery, setupQuery, signInSearchSchema } from "@/web/features/auth";

export const Route = createFileRoute("/sign-in")({
  validateSearch: signInSearchSchema,
  staticData: { title: "Sign in" },
  beforeLoad: async ({ context, search }) => {
    const [session, setup] = await Promise.all([
      context.queryClient.ensureQueryData(sessionQuery),
      context.queryClient.ensureQueryData(setupQuery),
    ]);
    if (session) {
      throw redirect({ href: search.redirect ?? "/" });
    }
    if (setup.isWorkspaceEmpty) {
      throw redirect({ to: "/sign-up" });
    }
  },
  component: SignInRoute,
});

function SignInRoute() {
  const { redirect: redirectTo } = Route.useSearch();
  return <SignInPage redirectTo={redirectTo} />;
}
