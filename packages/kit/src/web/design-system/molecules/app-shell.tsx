import { useFormatForAria, useHotkey } from "@tanstack/react-hotkeys";
import type { AppHotkey } from "@tanstack/react-hotkeys";
import type { ReactNode } from "react";

import { cn } from "../foundations/cn";
import { SidebarCollapseIcon, SidebarExpandIcon } from "../foundations/icons";
import { createStoredPreference } from "../foundations/stored-preference";
import { IconButton } from "../primitives/icon-button";
import { IconSwap } from "../primitives/icon-swap";
import { Tooltip } from "../primitives/tooltip";
import { MobileMenu } from "./mobile-menu";
import { SidebarContext } from "./sidebar";

// The choice outlives a reload: people set it once.
const sidebarState = createStoredPreference({
  key: "sidebar",
  values: ["expanded", "collapsed"],
  fallback: "expanded",
});
// A named hook: the React Compiler would read `sidebarState.use()` as React's own use().
const useSidebarState = sidebarState.use;

type AppShellProps = {
  /** A Sidebar.Root with the app's navigation. */
  sidebar: ReactNode;
  /** The shortcut that collapses and expands the sidebar, from app-hotkeys.ts. */
  collapseHotkey?: AppHotkey;
  children: ReactNode;
};

/**
 * The frame of every page: the Sidebar on the left (collapsible to icons) and the page in an inset
 * surface. Under 768px the page fills the screen and the sidebar opens from the Menu pill at the
 * bottom (MobileMenu), one group per tab, closed on navigation. No bar above the page: the sidebar's
 * toggle floats at the page's top start corner, in a column the page leaves free.
 */
export function AppShell({ sidebar, collapseHotkey, children }: AppShellProps) {
  const isCollapsed = useSidebarState() === "collapsed";

  const formatForAria = useFormatForAria();

  const toggleCollapsed = () => sidebarState.set(isCollapsed ? "expanded" : "collapsed");

  useHotkey(collapseHotkey ?? null, toggleCollapsed);

  const toggleLabel = isCollapsed ? "Expand sidebar" : "Collapse sidebar";

  const toggle = (
    <Tooltip label={toggleLabel} hotkey={collapseHotkey?.hotkey ?? undefined} side="bottom">
      <IconButton
        icon={
          // The icon shows what a click does: close the open panel, open the closed one.
          <IconSwap
            icon={isCollapsed ? SidebarExpandIcon : SidebarCollapseIcon}
            state={isCollapsed ? "collapsed" : "expanded"}
          />
        }
        label={toggleLabel}
        aria-keyshortcuts={collapseHotkey ? formatForAria(collapseHotkey.hotkey) : undefined}
        onClick={toggleCollapsed}
      />
    </Tooltip>
  );

  return (
    <div className="flex h-dvh bg-page">
      {/* The first stop for the keyboard: past the sidebar, straight to the page. */}
      {/* A plain anchor, not the router's Link: the browser moves focus to #main. */}
      <a
        href="#main"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:start-2 focus-visible:top-2 focus-visible:z-50 focus-visible:flex focus-visible:h-control focus-visible:items-center focus-visible:rounded-full focus-visible:bg-surface focus-visible:px-4 focus-visible:font-medium focus-visible:shadow-popover"
      >
        Skip to content
      </a>
      <div
        data-collapsed={isCollapsed || undefined}
        className={cn(
          "hidden shrink-0 flex-col overflow-x-clip transition-sidebar md:flex",
          isCollapsed ? "w-15" : "w-60",
        )}
      >
        <SidebarContext value={{ mode: isCollapsed ? "collapsed" : "expanded" }}>
          {sidebar}
        </SidebarContext>
      </div>
      {/*
       * The page is one surface flush with the window's top, end and bottom edges; only the corners
       * on the sidebar's side round off, so no strip of the backdrop shows around it.
       */}
      <div className="relative flex min-w-0 flex-1 flex-col md:rounded-s-xl md:bg-surface md:shadow-border">
        {/* Where it always was, without a bar of its own: the page keeps its start column free below it. */}
        <div className="absolute start-2 top-2 z-10 hidden md:flex">{toggle}</div>
        {/* relative: screen-reader-only text and other absolute parts stay inside the scroll area. */}
        <main
          id="main"
          tabIndex={-1}
          className="relative min-h-0 flex-1 overflow-y-auto overscroll-none pb-floating outline-none md:ps-12 md:pb-0"
        >
          {children}
        </main>
        <MobileMenu sidebar={sidebar} />
      </div>
    </div>
  );
}
