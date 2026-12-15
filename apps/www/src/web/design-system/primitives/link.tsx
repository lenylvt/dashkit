import { createLink } from "@tanstack/react-router";
import type { ComponentProps } from "react";

import { cn } from "../foundations/cn";
import { ChevronRightIcon } from "../foundations/icons";
import { Icon } from "./icon";

const VARIANTS = {
  /** A link inside a sentence: underlined, in the text's own color. */
  inline:
    "text-primary-foreground underline decoration-control-edge decoration-from-font underline-offset-2 hover:decoration-primary-foreground",
  /** A record's name in a table or list: underlined only on hover, where the row already says it links. */
  quiet:
    "font-medium text-primary-foreground decoration-control-edge decoration-from-font underline-offset-2 hover:underline",
  /** "Learn more": leads further; its chevron shifts on hover. */
  more: "group/more hit-area inline-flex items-center gap-1 font-medium text-accent-text",
} as const;

type AnchorProps = ComponentProps<"a"> & { variant?: keyof typeof VARIANTS };

function Anchor({ variant = "inline", className, children, ...props }: AnchorProps) {
  return (
    <a {...props} className={cn("rounded-xs break-words", VARIANTS[variant], className)}>
      {children}
      {variant === "more" && (
        <Icon
          icon={ChevronRightIcon}
          className="transition-transform duration-(--duration-fast) ease-out motion-safe:group-hover/more:translate-x-0.5"
        />
      )}
    </a>
  );
}

/**
 * Navigates: to a route (typed `to` and `params`, like TanStack Router's Link) or, with `href`,
 * to another site. Its text says where it goes. To run an action, use Button.
 */
export const Link = createLink(Anchor);
