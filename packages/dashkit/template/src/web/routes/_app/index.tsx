import { createFileRoute } from "@tanstack/react-router";

import { DashboardIcon } from "@/web/design-system/foundations/icons";
import { HomePage } from "@/web/features/home";

export const Route = createFileRoute("/_app/")({
  staticData: {
    title: "Home",
    nav: { group: "Workspace", icon: DashboardIcon, hotkey: "H", order: -1 },
  },
  component: HomePage,
});
