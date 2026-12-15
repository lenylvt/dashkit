import { Menu as BaseMenu } from "@base-ui/react/menu";
import { useFormatForAria } from "@tanstack/react-hotkeys";
import { Separator as BaseSeparator } from "@base-ui/react/separator";
import type { ComponentProps, ReactElement, ReactNode } from "react";

import { cn } from "../foundations/cn";
import { MENU_GROUP_LABEL, MENU_ROW } from "../foundations/menu-row";
import { CheckIcon, ChevronRightIcon } from "../foundations/icons";
import { POPUP_OFFSET } from "../foundations/popup-offset";
import { Icon } from "./icon";
import type { IconGlyph } from "./icon";
import { Shortcut } from "./shortcut";

type Hotkey = ComponentProps<typeof Shortcut>["hotkey"];

function Root(props: ComponentProps<typeof BaseMenu.Root>) {
  return <BaseMenu.Root {...props} />;
}

/** The control that opens the menu: a Button or IconButton. */
function Trigger({ children }: { children: ReactElement }) {
  return <BaseMenu.Trigger render={children} />;
}

type PopupProps = {
  align?: "start" | "center" | "end";
  side?: "top" | "bottom" | "left" | "right";
  children: ReactNode;
};

/** The surface of the menu, anchored to its trigger and growing from it. */
function Popup({ align = "start", side = "bottom", children }: PopupProps) {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner
        side={side}
        align={align}
        sideOffset={POPUP_OFFSET.list}
        className="z-50 outline-none"
      >
        <BaseMenu.Popup className="max-h-available min-w-anchor overflow-y-auto overscroll-contain rounded-lg bg-surface p-1 shadow-popover outline-none transition-popup">
          {children}
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}

const ITEM_VARIANTS = {
  default: "text-primary-foreground",
  danger: "text-danger-text",
} as const;

type ItemProps = Omit<ComponentProps<typeof BaseMenu.Item>, "className" | "render"> & {
  icon?: IconGlyph;
  /** The shortcut that runs the same action, shown on the right. */
  hotkey?: Hotkey;
  /** danger for what deletes or cannot be undone. */
  variant?: keyof typeof ITEM_VARIANTS;
};

/** One action. Its row shares the control height, so it lines up with the trigger. */
function Item({ icon, hotkey, variant = "default", children, ...props }: ItemProps) {
  const formatForAria = useFormatForAria();
  return (
    <BaseMenu.Item
      aria-keyshortcuts={hotkey ? formatForAria(hotkey) : undefined}
      {...props}
      className={cn(MENU_ROW, ITEM_VARIANTS[variant])}
    >
      {icon && <Icon icon={icon} />}
      <span
        title={typeof children === "string" ? children : undefined}
        className="min-w-0 flex-1 truncate"
      >
        {children}
      </span>
      {hotkey && <Shortcut hotkey={hotkey} />}
    </BaseMenu.Item>
  );
}

type CheckboxItemProps = Omit<
  ComponentProps<typeof BaseMenu.CheckboxItem>,
  "className" | "render" | "children"
> & { children: ReactNode };

/** An option that stays on or off, such as "Show hidden files"; a check marks it on. */
function CheckboxItem({ children, ...props }: CheckboxItemProps) {
  return (
    <BaseMenu.CheckboxItem {...props} className={MENU_ROW}>
      <span
        title={typeof children === "string" ? children : undefined}
        className="min-w-0 flex-1 truncate"
      >
        {children}
      </span>
      <BaseMenu.CheckboxItemIndicator className="flex text-accent-text">
        <Icon icon={CheckIcon} />
      </BaseMenu.CheckboxItemIndicator>
    </BaseMenu.CheckboxItem>
  );
}

/** Groups items under a GroupLabel. */
function Group({ children }: { children: ReactNode }) {
  return <BaseMenu.Group>{children}</BaseMenu.Group>;
}

/** The name of a group of items, in sentence case. */
function GroupLabel({ children }: { children: ReactNode }) {
  return <BaseMenu.GroupLabel className={MENU_GROUP_LABEL}>{children}</BaseMenu.GroupLabel>;
}

function SubmenuRoot(props: ComponentProps<typeof BaseMenu.SubmenuRoot>) {
  return <BaseMenu.SubmenuRoot {...props} />;
}

/** The item that opens a nested menu to its side; then a Menu.Popup with side="right". */
function SubmenuTrigger({ icon, children }: { icon?: IconGlyph; children: ReactNode }) {
  return (
    <BaseMenu.SubmenuTrigger className={cn(MENU_ROW, "data-popup-open:bg-selected")}>
      {icon && <Icon icon={icon} />}
      <span
        title={typeof children === "string" ? children : undefined}
        className="min-w-0 flex-1 truncate"
      >
        {children}
      </span>
      <Icon icon={ChevronRightIcon} className="text-tertiary-foreground" />
    </BaseMenu.SubmenuTrigger>
  );
}

/** Splits groups of actions. */
function Separator() {
  return <BaseSeparator className="-mx-1 my-1 h-px bg-divider" />;
}

/**
 * A list of actions opened from a button. Assemble Menu.Root > Menu.Trigger + Menu.Popup >
 * Menu.Item, Menu.CheckboxItem, Menu.Group with Menu.GroupLabel, Menu.Separator; nest with
 * Menu.SubmenuRoot > Menu.SubmenuTrigger + Menu.Popup side="right". For picking a value, use Select.
 */
export const Menu = {
  Root,
  Trigger,
  Popup,
  Item,
  CheckboxItem,
  Group,
  GroupLabel,
  SubmenuRoot,
  SubmenuTrigger,
  Separator,
};
