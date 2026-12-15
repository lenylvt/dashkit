import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { createContext, use, useId, useState } from "react";
import type { ReactNode } from "react";

import { cn } from "../foundations/cn";
import { ActivePill, activeLabelClass } from "./active-pill";

// The tab that draws the pill needs the current value; Base UI only exposes it as an attribute.
const TabsContext = createContext<{ value: string; pillId: string } | null>(null);

type RootProps = {
  onValueChange?: (value: string) => void;
  className?: string;
  children: ReactNode;
} & (
  | {
      /** Controlled value, such as a search param, so reload and share keep the tab. */
      value: string;
      defaultValue?: never;
    }
  | {
      /** The tab shown first; the tabs then keep their own state. */
      defaultValue: string;
      value?: never;
    }
);

function Root({ defaultValue = "", value, onValueChange, className, children }: RootProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const current = value ?? uncontrolled;
  const pillId = useId();
  return (
    <TabsContext value={{ value: current, pillId }}>
      <BaseTabs.Root
        value={current}
        onValueChange={(next) => {
          if (typeof next !== "string") {
            return;
          }
          setUncontrolled(next);
          onValueChange?.(next);
        }}
        className={cn("flex flex-col gap-4", className)}
      >
        {children}
      </BaseTabs.Root>
    </TabsContext>
  );
}

function List({ label, children }: { label: string; children: ReactNode }) {
  return (
    <BaseTabs.List
      aria-label={label} // Padding keeps focus rings inside the scroll box, which clips them otherwise.
      className="isolate -m-1 flex items-center gap-1 overflow-x-auto p-1"
    >
      {children}
    </BaseTabs.List>
  );
}

function Tab({ value, children }: { value: string; children: ReactNode }) {
  const context = use(TabsContext);
  const isActive = context?.value === value;
  return (
    <BaseTabs.Tab
      value={value}
      className={cn(
        "flex h-control shrink-0 items-center rounded-full px-3.5 text-body font-medium whitespace-nowrap select-none hit-area pressable",
        activeLabelClass(isActive),
      )}
    >
      {isActive && context && <ActivePill layoutId={context.pillId} />}
      <span className="relative">{children}</span>
    </BaseTabs.Tab>
  );
}

function Panel({ value, children }: { value: string; children: ReactNode }) {
  return (
    <BaseTabs.Panel
      value={value}
      className="rounded-md outline-accent-solid focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      {children}
    </BaseTabs.Panel>
  );
}

/**
 * Switches the content below between views. Assemble Tabs.Root > Tabs.List > Tabs.Tab, then one
 * Tabs.Panel per tab. For a mode that changes how the same content shows, use SegmentedControl.
 */
export const Tabs = { Root, List, Tab, Panel };
