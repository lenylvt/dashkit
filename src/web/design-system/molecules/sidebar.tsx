import { createLink } from "@tanstack/react-router";
import { Children, createContext, use, useId, useLayoutEffect } from "react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../foundations/cn";
import { formatNumber } from "../foundations/format-number";
import { Icon } from "../primitives/icon";
import type { IconGlyph } from "../primitives/icon";
import { NumberChange } from "../primitives/number-change";
import { Tooltip } from "../primitives/tooltip";

type SidebarState = {
  /**
   * expanded: icons and labels. collapsed: icons only, each label faded out and in a tooltip.
   * menu: inside the phone's menu, one group at a time, picked with tabs.
   */
  mode: "expanded" | "collapsed" | "menu";
  /** Called when an item is chosen, so a menu holding the sidebar can close. */
  onNavigate?: () => void;
  /** Set by the phone's menu: each group names its tab, and the one holding the current page says so. */
  menu?: {
    addGroup: (label: string, itemCount: number) => () => void;
    markCurrent: (label: string) => void;
  };
  /** In the phone's menu: items come in from the bottom as it opens, leave from the top as it closes. */
  menuPhase?: "opening" | "settled" | "closing";
  /** In the phone's menu: the group its tab shows; the others stay mounted, hidden. */
  menuGroup?: string;
};

// Which group an item sits in, so the phone's menu can open on the current page's group.
const GroupLabelContext = createContext<string | null>(null);
// An item's place in its group, so the phone's menu brings the items in one after the other.
const StaggerIndexContext = createContext({ index: 0, count: 1 });

/** Set by AppShell: how the sidebar shows, and what happens once an item is chosen. */
export const SidebarContext = createContext<SidebarState>({ mode: "expanded" });

type RootProps = {
  /** Names the navigation for screen readers ("Main"). */
  label: string;
  children: ReactNode;
};

function Root({ label, children }: RootProps) {
  const { mode } = use(SidebarContext);

  return (
    <nav
      aria-label={label}
      className={cn(
        "flex min-h-0 flex-1 flex-col",
        mode === "menu" ? "p-1" : "gap-6 overflow-y-auto p-3",
      )}
    >
      {children}
    </nav>
  );
}

type HeaderProps = {
  /** The product's or workspace's name. */
  name: string;
  /** Its mark; it stands alone when the sidebar is collapsed. */
  icon: IconGlyph;
};

/** The top of the sidebar: the product's mark and name. */
function Header({ name, icon }: HeaderProps) {
  const { mode } = use(SidebarContext);

  // The phone's top bar already names the product.
  if (mode === "menu") {
    return null;
  }

  return (
    <div className="flex h-control items-center px-1 text-subtitle font-semibold">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-accent-solid text-on-accent">
        <Icon icon={icon} />
      </span>
      <span title={name} className="min-w-0 flex-1 truncate transition-sidebar-label">
        {name}
      </span>
    </div>
  );
}

/** Related items under a short label; collapsed, the label fades into a short line. */
function Group({ label, children }: { label: string; children: ReactNode }) {
  const labelId = useId();
  const { mode, menu, menuGroup } = use(SidebarContext);

  const itemCount = Children.count(children);
  useLayoutEffect(() => menu?.addGroup(label, itemCount), [menu, label, itemCount]);

  if (mode === "menu") {
    // Kept mounted while hidden, so the menu knows which group holds the current page.
    return (
      <GroupLabelContext value={label}>
        <div role="tabpanel" aria-label={label} hidden={menuGroup !== label}>
          <ul className="flex flex-col gap-0.5">
            {Children.map(children, (child, index) => (
              <StaggerIndexContext value={{ index, count: itemCount }}>{child}</StaggerIndexContext>
            ))}
          </ul>
        </div>
      </GroupLabelContext>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="relative flex">
        <span
          id={labelId}
          className="min-w-0 flex-1 truncate px-2.5 text-caption text-tertiary-foreground select-none transition-sidebar-fade"
        >
          {label}
        </span>
        {/* Collapsed, the label becomes a short line under the icon column, so groups stay apart. */}
        <span
          aria-hidden
          className="absolute start-2.5 top-1/2 h-px w-4 rounded-full bg-control-off transition-sidebar-standin"
        />
      </div>
      <GroupLabelContext value={label}>
        <ul aria-labelledby={labelId} className="flex flex-col gap-0.5">
          {children}
        </ul>
      </GroupLabelContext>
    </div>
  );
}

type ItemAnchorProps = Omit<ComponentProps<"a">, "children"> & {
  icon: IconGlyph;
  /** The page's name, as in its title. */
  label: string;
  /** Unread or pending items; hidden at 0. */
  count?: number;
};

function ItemAnchor({ icon, label, count, className, onClick, ...props }: ItemAnchorProps) {
  const { mode, onNavigate, menu, menuPhase } = use(SidebarContext);
  const groupLabel = use(GroupLabelContext);
  const stagger = use(StaggerIndexContext);
  const isCurrent = props["aria-current"] === "page";

  useLayoutEffect(() => {
    if (isCurrent && groupLabel !== null) {
      menu?.markCurrent(groupLabel);
    }
  }, [isCurrent, groupLabel, menu]);

  const hasCount = count !== undefined && count > 0;

  return (
    <li
      // The phone's menu opens from the pill at the bottom: items come in bottom first, after the
      // tabs, and leave top first, the reverse.
      className={cn(
        mode === "menu" &&
          menuPhase !== "settled" &&
          (menuPhase === "closing" ? "animate-stagger-item-exit" : "animate-stagger-item"),
      )}
      style={
        mode === "menu"
          ? {
              animationDelay:
                menuPhase === "closing"
                  ? `calc(var(--stagger-item-exit) * ${stagger.index})`
                  : `calc(var(--stagger-item) * ${stagger.count - stagger.index})`,
            }
          : undefined
      }
    >
      {/* Always the same tree, only the tooltip turns on: the link keeps focus as the mode flips. */}
      <Tooltip label={label} side="right" disabled={mode !== "collapsed"}>
        <a
          {...props}
          aria-label={
            mode === "collapsed"
              ? hasCount
                ? `${label}, ${formatNumber(count)}`
                : label
              : undefined
          }
          onClick={(event) => {
            onClick?.(event);

            onNavigate?.();
          }}
          className={cn(
            // px-2.5 around a 16px icon makes a 36px circle when collapsed: the icon never moves.
            "flex items-center px-2.5 text-body font-medium text-secondary-foreground outline-accent-solid select-none",
            // A phone's menu row is a full touch target.
            // In the menu, concentric with the panel: its radius minus the 4px around the list.
            mode === "menu" ? "h-11 rounded-lg" : "h-control rounded-full",
            "hit-area pressable hover:bg-hover hover:text-primary-foreground focus-visible:outline-2 focus-visible:-outline-offset-2",
            "current:bg-selected current:text-primary-foreground",
            className,
          )}
        >
          <span className="relative flex shrink-0">
            <Icon icon={icon} />
            {/* Collapsed, the count shrinks to a dot, so pending work is still visible. */}
            {hasCount && (
              <span className="absolute -end-1 -top-1 size-2 rounded-full bg-accent-solid ring-2 ring-page transition-sidebar-standin" />
            )}
          </span>
          <span className="flex min-w-0 flex-1 items-center gap-2 overflow-clip whitespace-nowrap transition-sidebar-label">
            <span title={label} className="min-w-0 flex-1 truncate">
              {label}
            </span>
            {hasCount && (
              <span className="text-micro text-tertiary-foreground">
                <NumberChange value={count} />
              </span>
            )}
          </span>
        </a>
      </Tooltip>
    </li>
  );
}

/** The bottom of the sidebar: the account menu, settings, help. */
function Footer({ children }: { children: ReactNode }) {
  const { mode } = use(SidebarContext);

  return <div className={cn("flex flex-col gap-1", mode !== "menu" && "mt-auto")}>{children}</div>;
}

/**
 * The app's main navigation, shown by AppShell: Sidebar.Root > Sidebar.Header, Sidebar.Group >
 * Sidebar.Item (typed router links with an icon and a label; the current page is marked by the
 * router's aria-current), Sidebar.Footer. On phones AppShell shows the same tree in MobileMenu, one
 * group per tab. For sections inside a page, use Tabs.
 */
export const Sidebar = { Root, Header, Group, Item: createLink(ItemAnchor), Footer };
