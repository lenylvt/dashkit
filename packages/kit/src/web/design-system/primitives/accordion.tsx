import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../foundations/cn";
import { ChevronDownIcon } from "../foundations/icons";
import { Icon } from "./icon";

type RootProps = Omit<ComponentProps<typeof BaseAccordion.Root>, "className" | "render"> & {
  className?: string;
};

function Root({ className, ...props }: RootProps) {
  return (
    <BaseAccordion.Root
      {...props}
      className={cn("flex flex-col divide-y divide-selected", className)}
    />
  );
}

type ItemProps = Omit<ComponentProps<typeof BaseAccordion.Item>, "className" | "render">;

function Item(props: ItemProps) {
  return <BaseAccordion.Item {...props} />;
}

/** The heading of one section; the whole row toggles it and the chevron turns. */
function Trigger({ children }: { children: ReactNode }) {
  return (
    <BaseAccordion.Header>
      <BaseAccordion.Trigger className="group flex min-h-control w-full pressable items-center justify-between gap-4 py-3 text-start text-body font-medium select-none">
        {children}
        <Icon
          icon={ChevronDownIcon}
          className="text-tertiary-foreground transition-transform duration-(--duration-moderate) ease-out motion-safe:group-data-panel-open:rotate-180"
        />
      </BaseAccordion.Trigger>
    </BaseAccordion.Header>
  );
}

/** Kept in the page while closed, so find-in-page reveals it. */
function Panel({ children }: { children: ReactNode }) {
  return (
    <BaseAccordion.Panel hiddenUntilFound className="transition-collapse">
      {/* The outer div clips as the row grows; padding lives inside, or it would show when closed. */}
      <div>
        <div className="pb-3 text-body text-secondary-foreground text-pretty">{children}</div>
      </div>
    </BaseAccordion.Panel>
  );
}

/**
 * A list of sections that open one at a time (or several, with `multiple`): FAQs, settings
 * groups. Assemble Accordion.Root > Accordion.Item > Accordion.Trigger + Accordion.Panel. For one
 * section alone, use Collapsible.
 */
export const Accordion = { Root, Item, Trigger, Panel };
