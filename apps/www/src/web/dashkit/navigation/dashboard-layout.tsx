import { useAppHotkeys } from "@tanstack/react-hotkeys";
import { Outlet } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { AppShell } from "@/web/design-system/molecules/app-shell";

import { DashboardSidebar } from "./dashboard-sidebar";

/**
 * The layout route of every dashboard page: AppShell with the sidebar built from the routes, the
 * page in the inset. Use it as the component of a pathless layout route (routes/_app.tsx).
 */
export function DashboardLayout({ footer }: { footer?: ReactNode }) {
  const appHotkeys = useAppHotkeys();

  return (
    <AppShell
      sidebar={<DashboardSidebar footer={footer} />}
      collapseHotkey={appHotkeys["sidebar.toggle"]}
    >
      <Outlet />
    </AppShell>
  );
}
