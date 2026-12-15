import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Menubar as BaseMenubar } from "@base-ui/react/menubar";
import type { ReactNode } from "react";

import { cn } from "../foundations/cn";

function Root({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <BaseMenubar className={cn("flex items-center gap-0.5", className)}>{children}</BaseMenubar>
  );
}

/** A top-level menu name, such as "File"; once one menu is open, hovering the others opens them. */
function Trigger({ children }: { children: ReactNode }) {
  return (
    <BaseMenu.Trigger className="flex h-control items-center rounded-full px-3 text-body font-medium select-none hit-area pressable hover:bg-hover data-popup-open:bg-selected">
      {children}
    </BaseMenu.Trigger>
  );
}

/**
 * The menus of a desktop-style app (File, Edit, View). Assemble Menubar.Root > Menu.Root >
 * Menubar.Trigger + Menu.Popup > Menu.Item. Most web apps need a Menu button instead.
 */
export const Menubar = { Root, Trigger };
