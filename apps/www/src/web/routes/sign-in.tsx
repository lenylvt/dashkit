import { createFileRoute, redirect } from "@tanstack/react-router";

import { sessionQuery, setupQuery } from "@/web/features/auth/auth-queries";
import { signInSearchSchema } from "@/web/features/auth/safe-redirect";
import { SignInPage } from "@/web/features/auth/sign-in-page";

export const Route = createFileRoute("/sign-in")({
  validateSearch: signInSearchSchema,
  staticData: { title: "Sign in" },
  beforeLoad: async ({ context, search }) => {
    const session = await context.queryClient.ensureQueryData(sessionQuery);
    if (session) {
      throw redirect({ href: search.redirect ?? "/" });
    }
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(setupQuery),
  component: SignInRoute,
});

function SignInRoute() {
  const { redirect: redirectTo, error } = Route.useSearch();
  const { isWorkspaceEmpty } = Route.useLoaderData();
  return (
    <SignInPage redirectTo={redirectTo} errorCode={error} isWorkspaceEmpty={isWorkspaceEmpty} />
  );
}
