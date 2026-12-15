import { createFileRoute } from "@tanstack/react-router";

import { FolderIcon, PlusIcon } from "@/web/design-system/foundations/icons";

// The projects section: its list and each project's page sit under it, so the breadcrumb starts here.
export const Route = createFileRoute("/_app/projects")({
  staticData: {
    title: "Projects",
    nav: {
      group: "Workspace",
      icon: FolderIcon,
      hotkey: "P",
      actions: [{ id: "new-project", label: "New project", icon: PlusIcon, search: { new: true } }],
    },
  },
});
