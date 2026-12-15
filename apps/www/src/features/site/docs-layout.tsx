import { useAppHotkeys } from "@tanstack/react-hotkeys";
import { Outlet } from "@tanstack/react-router";

import { AppShell } from "@/web/design-system/molecules/app-shell";

import { DocsSidebar } from "./docs-sidebar";

/** The frame of the site's pages: the docs sidebar, the page in the inset. */
export function DocsLayout() {
  const appHotkeys = useAppHotkeys();

  return (
    <AppShell sidebar={<DocsSidebar />} collapseHotkey={appHotkeys["sidebar.toggle"]}>
      <Outlet />
    </AppShell>
  );
}
