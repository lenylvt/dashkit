import { createFileRoute } from "@tanstack/react-router";

import { SettingsIcon } from "@/web/design-system/foundations/icons";
import { SettingsPage } from "@/web/features/settings";

export const Route = createFileRoute("/_app/settings")({
  staticData: {
    title: "Settings",
    nav: { group: "Account", icon: SettingsIcon, hotkey: "S" },
  },
  component: SettingsPage,
});
