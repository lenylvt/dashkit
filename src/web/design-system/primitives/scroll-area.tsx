import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import type { ReactNode } from "react";

import { cn } from "../foundations/cn";

const SURFACES = {
  none: "",
  /** Set into the surface around it, such as a list inside a card. */
  inset: "rounded-lg bg-page shadow-border",
} as const;

type ScrollAreaProps = {
  children: ReactNode;
  surface?: keyof typeof SURFACES;
  /** Names the region when it holds content worth reaching by keyboard, such as "Messages". */
  label?: string;
  /** Placement and size only, such as a max height. */
  className?: string;
};

/**
 * A scrolling region with a thin scrollbar that matches the system and shows while scrolling or
 * hovered. Lists of 100+ rows use TanStack Virtual inside it.
 */
export function ScrollArea({ children, label, surface = "none", className }: ScrollAreaProps) {
  return (
    <BaseScrollArea.Root
      className={cn("relative flex min-h-0 overflow-hidden", SURFACES[surface], className)}
    >
      <BaseScrollArea.Viewport
        aria-label={label}
        role={label === undefined ? undefined : "region"}
        className="min-h-0 flex-1 overscroll-contain outline-accent-solid focus-visible:outline-2 focus-visible:-outline-offset-2"
      >
        <BaseScrollArea.Content>{children}</BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      <BaseScrollArea.Scrollbar
        orientation="vertical"
        className="m-0.5 flex w-1.5 justify-center rounded-full opacity-0 transition-opacity duration-(--duration-moderate) data-hovering:opacity-100 data-scrolling:opacity-100 data-scrolling:duration-0"
      >
        <BaseScrollArea.Thumb className="w-full rounded-full bg-control-edge" />
      </BaseScrollArea.Scrollbar>
    </BaseScrollArea.Root>
  );
}
