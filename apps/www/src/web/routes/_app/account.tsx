import { createFileRoute } from "@tanstack/react-router";

import { UserIcon } from "@/web/design-system/foundations/icons";
import { AccountPage } from "@/web/features/auth/account-page";
import { passkeysQuery } from "@/web/features/auth/passkey-queries";

export const Route = createFileRoute("/_app/account")({
  staticData: {
    title: "Account",
    nav: { group: "Account", icon: UserIcon, hotkey: "A" },
  },
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(passkeysQuery);
  },
  component: AccountPage,
});
