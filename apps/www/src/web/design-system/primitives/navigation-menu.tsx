import { NavigationMenu as BaseNavigationMenu } from "@base-ui/react/navigation-menu";
import type { ReactNode } from "react";

import { cn } from "../foundations/cn";
import { ChevronDownIcon } from "../foundations/icons";
import { POPUP_OFFSET } from "../foundations/popup-offset";
import { Icon } from "./icon";

/** The bar, and the one popup that every Content opens in and resizes between. */
function Root({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <BaseNavigationMenu.Root className={cn("relative", className)}>
      {children}
      <BaseNavigationMenu.Portal>
        <BaseNavigationMenu.Positioner
          align="start"
          sideOffset={POPUP_OFFSET.panel}
          collisionPadding={16}
          className="z-50"
        >
          <BaseNavigationMenu.Popup className="size-popup overflow-hidden rounded-xl bg-surface shadow-popover outline-none transition-popup transition-resize">
            <BaseNavigationMenu.Viewport className="relative size-full" />
          </BaseNavigationMenu.Popup>
        </BaseNavigationMenu.Positioner>
      </BaseNavigationMenu.Portal>
    </BaseNavigationMenu.Root>
  );
}

function List({ children }: { children: ReactNode }) {
  return (
    <BaseNavigationMenu.List className="flex items-center gap-0.5">
      {children}
    </BaseNavigationMenu.List>
  );
}

function Item({ children }: { children: ReactNode }) {
  return <BaseNavigationMenu.Item>{children}</BaseNavigationMenu.Item>;
}

/** A section name that opens its Content on hover or click. */
function Trigger({ children }: { children: ReactNode }) {
  return (
    <BaseNavigationMenu.Trigger className="group flex h-control items-center gap-1 rounded-full ps-3 pe-2.5 text-body font-medium select-none hit-area pressable hover:bg-hover data-popup-open:bg-selected">
      {children}
      <BaseNavigationMenu.Icon className="flex text-tertiary-foreground transition-transform duration-(--duration-moderate) ease-out motion-safe:group-data-popup-open:rotate-180">
        <Icon icon={ChevronDownIcon} />
      </BaseNavigationMenu.Icon>
    </BaseNavigationMenu.Trigger>
  );
}

/** What a section holds; its links slide in from the side of the section you came from. */
function Content({ children }: { children: ReactNode }) {
  return (
    <BaseNavigationMenu.Content className="grid w-max max-w-(--available-width) grid-cols-1 gap-1 p-2 transition-nav-content sm:grid-cols-2">
      {children}
    </BaseNavigationMenu.Content>
  );
}

type LinkProps = { href: string; title: string; description?: string };

/** A destination: a title, and one line saying what is there. */
function Link({ href, title, description }: LinkProps) {
  return (
    <BaseNavigationMenu.Link
      href={href}
      className="flex w-60 flex-col gap-0.5 rounded-md p-2.5 select-none hover:bg-hover"
    >
      <span className="text-body font-medium">{title}</span>
      {description !== undefined && (
        <span className="text-caption text-secondary-foreground text-pretty">{description}</span>
      )}
    </BaseNavigationMenu.Link>
  );
}

/**
 * A site's top navigation with sections that open panels of links. Assemble NavigationMenu.Root >
 * NavigationMenu.List > NavigationMenu.Item > NavigationMenu.Trigger + NavigationMenu.Content >
 * NavigationMenu.Link. For app navigation, use links in a sidebar.
 */
export const NavigationMenu = { Root, List, Item, Trigger, Content, Link };
