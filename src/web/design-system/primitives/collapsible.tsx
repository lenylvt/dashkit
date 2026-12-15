import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../foundations/cn";
import { ChevronRightIcon } from "../foundations/icons";
import { Icon } from "./icon";

type RootProps = Omit<ComponentProps<typeof BaseCollapsible.Root>, "className" | "render"> & {
  className?: string;
};

function Root({ className, ...props }: RootProps) {
  return <BaseCollapsible.Root {...props} className={cn("flex flex-col", className)} />;
}

/** The row that shows or hides the panel; its chevron turns to point at the open content. */
function Trigger({ children }: { children: ReactNode }) {
  return (
    <BaseCollapsible.Trigger className="group flex h-control items-center gap-2 rounded-full ps-2.5 pe-3.5 text-body font-medium select-none pressable hover:bg-hover">
      <Icon
        icon={ChevronRightIcon}
        className="text-tertiary-foreground transition-transform duration-(--duration-moderate) ease-out motion-safe:group-data-panel-open:rotate-90"
      />
      {children}
    </BaseCollapsible.Trigger>
  );
}

/** Kept in the page while closed, so find-in-page reveals it. */
function Panel({ children }: { children: ReactNode }) {
  return (
    <BaseCollapsible.Panel hiddenUntilFound className="transition-collapse">
      {/* The outer div clips as the row grows; padding lives inside, or it would show when closed. */}
      <div>
        <div className="ps-8 pt-1 pb-2 text-body text-secondary-foreground">{children}</div>
      </div>
    </BaseCollapsible.Panel>
  );
}

/**
 * One section that opens and closes (advanced options, details). Assemble Collapsible.Root >
 * Collapsible.Trigger + Collapsible.Panel. For several sections in a list, use Accordion.
 */
export const Collapsible = { Root, Trigger, Panel };
