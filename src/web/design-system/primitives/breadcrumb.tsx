import { createLink } from "@tanstack/react-router";
import type { ComponentProps, ReactNode } from "react";

import { ChevronRightIcon } from "../foundations/icons";
import { Icon } from "./icon";

function Root({ children }: { children: ReactNode }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-caption text-secondary-foreground">
        {children}
      </ol>
    </nav>
  );
}

type AnchorProps = ComponentProps<"a">;

/** A step above the current page; its chevron points to the next step. */
function Anchor({ children, ...props }: AnchorProps) {
  return (
    <li className="flex min-w-0 items-center gap-1.5">
      <a
        {...props}
        className="hit-area block max-w-48 truncate rounded-xs py-1 hover:text-primary-foreground"
        title={typeof children === "string" ? children : undefined}
      >
        {children}
      </a>
      <Icon icon={ChevronRightIcon} size="small" className="text-tertiary-foreground" />
    </li>
  );
}

/** The page you are on: last, not a link. */
function Current({ children }: { children: string }) {
  return (
    <li className="min-w-0">
      <span
        aria-current="page"
        title={children}
        className="block max-w-64 truncate text-primary-foreground"
      >
        {children}
      </span>
    </li>
  );
}

/**
 * Where the page sits: Breadcrumb.Root > Breadcrumb.Item (typed router links, like Link) … then
 * Breadcrumb.Current. Goes in PageHeader's breadcrumb slot, only when pages nest.
 */
export const Breadcrumb = { Root, Item: createLink(Anchor), Current };
