import { Popover as BasePopover } from "@base-ui/react/popover";
import { useRef } from "react";
import type { ComponentProps, ReactElement, ReactNode } from "react";

import { POPUP_OFFSET } from "../foundations/popup-offset";

function Root(props: ComponentProps<typeof BasePopover.Root>) {
  return <BasePopover.Root {...props} />;
}

/** The control that opens the popover: a Button or IconButton. */
function Trigger({ children }: { children: ReactElement }) {
  return <BasePopover.Trigger render={children} />;
}

type PopupProps = {
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  children: ReactNode;
};

/** The surface, anchored to its trigger and growing from it. Focus moves inside; Escape closes. */
function Popup({ side = "bottom", align = "center", children }: PopupProps) {
  const popupRef = useRef<HTMLDivElement>(null);
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner
        side={side}
        align={align}
        sideOffset={POPUP_OFFSET.panel}
        className="z-50"
      >
        <BasePopover.Popup
          ref={popupRef}
          // From the keyboard, focus goes to the first control; from a pointer, to the surface, so a
          // tooltip on that control does not pop up uninvited.
          initialFocus={(openType) => (openType === "keyboard" ? true : popupRef.current)}
          className="flex max-h-available w-72 max-w-(--available-width) flex-col gap-3 overflow-y-auto overscroll-contain rounded-xl bg-surface p-4 shadow-popover outline-none transition-popup"
        >
          {children}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}

function Title({ children }: { children: ReactNode }) {
  return (
    <BasePopover.Title className="text-subtitle font-semibold break-words text-balance">
      {children}
    </BasePopover.Title>
  );
}

function Description({ children }: { children: ReactNode }) {
  return (
    <BasePopover.Description className="-mt-2 text-body text-secondary-foreground break-words text-pretty">
      {children}
    </BasePopover.Description>
  );
}

/** Wraps a Button that closes the popover. */
function Close({ children }: { children: ReactElement }) {
  return <BasePopover.Close render={children} />;
}

/**
 * Interactive content next to a control (a filter form, a share panel). Assemble Popover.Root >
 * Popover.Trigger + Popover.Popup > Popover.Title, Popover.Description, content. For a label only,
 * use Tooltip; for a list of actions, Menu; for a task that needs the whole attention, Dialog.
 */
export const Popover = { Root, Trigger, Popup, Title, Description, Close };
