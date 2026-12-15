import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../foundations/cn";
import { Menu } from "./menu";

function Root(props: ComponentProps<typeof BaseContextMenu.Root>) {
  return <BaseContextMenu.Root {...props} />;
}

const TRIGGER_VARIANTS = {
  /** Any element: a row, a card. */
  plain: "",
  /** An empty area, such as a canvas or a drop zone. */
  area: "flex items-center justify-center rounded-lg bg-page text-body text-secondary-foreground select-none",
} as const;

type TriggerProps = {
  children: ReactNode;
  variant?: keyof typeof TRIGGER_VARIANTS;
  /** Placement and size only. */
  className?: string;
};

/** The area that opens the menu on right click or long press. */
function Trigger({ children, variant = "plain", className }: TriggerProps) {
  return (
    <BaseContextMenu.Trigger className={cn(TRIGGER_VARIANTS[variant], className)}>
      {children}
    </BaseContextMenu.Trigger>
  );
}

/** Opens at the pointer at once (it is used all day) and only fades out. */
function Popup({ children }: { children: ReactNode }) {
  return (
    <BaseContextMenu.Portal>
      <BaseContextMenu.Positioner className="z-50 outline-none">
        <BaseContextMenu.Popup className="max-h-available min-w-48 overflow-y-auto overscroll-contain rounded-lg bg-surface p-1 shadow-popover outline-none transition-instant-in">
          {children}
        </BaseContextMenu.Popup>
      </BaseContextMenu.Positioner>
    </BaseContextMenu.Portal>
  );
}

/**
 * Right-click and long-press actions on an area. It repeats actions found elsewhere (a Menu
 * button), never holds the only way to an action. Assemble ContextMenu.Root > ContextMenu.Trigger +
 * ContextMenu.Popup > ContextMenu.Item, ContextMenu.Separator (the same items as Menu).
 */
export const ContextMenu = {
  Root,
  Trigger,
  Popup,
  Item: Menu.Item,
  Separator: Menu.Separator,
  Group: Menu.Group,
  GroupLabel: Menu.GroupLabel,
  CheckboxItem: Menu.CheckboxItem,
  SubmenuRoot: Menu.SubmenuRoot,
  SubmenuTrigger: Menu.SubmenuTrigger,
};
