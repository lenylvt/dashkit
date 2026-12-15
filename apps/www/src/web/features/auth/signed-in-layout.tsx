import { SignOutIcon } from "@/web/design-system/foundations/icons";
import { usePageCommands } from "@/web/dashkit/commands/page-commands";
import { DashboardLayout } from "@/web/dashkit/navigation/dashboard-layout";

import { useSignOut } from "./use-sign-out";

/** The dashboard frame behind sign-in, with "Sign out" in the command menu on every page. */
export function SignedInLayout() {
  const signOut = useSignOut();

  usePageCommands({
    label: "Account",
    commands: [
      { id: "account:sign-out", label: "Sign out", icon: SignOutIcon, run: () => void signOut() },
    ],
  });

  return <DashboardLayout />;
}
