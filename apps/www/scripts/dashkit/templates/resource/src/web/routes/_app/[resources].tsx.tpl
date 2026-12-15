import { createFileRoute } from "@tanstack/react-router";

import { FolderIcon, PlusIcon } from "@/web/design-system/foundations/icons";

// The «resources» section: its list and each «resource»'s page sit under it, so the breadcrumb starts here.
export const Route = createFileRoute("/_app/«resources»")({
  staticData: {
    title: "«Resources»",
    nav: {
      group: "Workspace",
      icon: FolderIcon,
      hotkey: "«HOTKEY»",
      actions: [{ id: "new-«resource»", label: "New «resource»", icon: PlusIcon, search: { new: true } }],
    },
  },
});
