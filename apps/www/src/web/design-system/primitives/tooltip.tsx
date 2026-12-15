import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { useFormatForDisplay } from "@tanstack/react-hotkeys";
import type { ComponentProps, ReactElement, ReactNode } from "react";

import type { Shortcut } from "./shortcut";

import { POPUP_OFFSET } from "../foundations/popup-offset";

type Hotkey = ComponentProps<typeof Shortcut>["hotkey"];

/** Wraps the app once: after the first tooltip opens, its neighbours open at once. */
export function TooltipProvider({ children }: { children: ReactNode }) {
  return (
    <BaseTooltip.Provider delay={400} closeDelay={0}>
      {children}
    </BaseTooltip.Provider>
  );
}

type TooltipProps = {
  /** What the control does, such as "Copy link". */
  label: string;
  /** The shortcut that runs the same action, shown after the label. */
  hotkey?: Hotkey;
  side?: "top" | "bottom" | "left" | "right";
  /** Off while the control shows its label itself; kept mounted so the control keeps its focus. */
  disabled?: boolean;
  /** The control it describes: a Button or IconButton. */
  children: ReactElement;
};

/**
 * A short label for a control, on hover and keyboard focus. It repeats what the control's own
 * label says (an IconButton's label) and never holds anything the user needs to act.
 */
export function Tooltip({ label, hotkey, side = "top", disabled, children }: TooltipProps) {
  const formatForDisplay = useFormatForDisplay();
  return (
    <BaseTooltip.Root disabled={disabled}>
      <BaseTooltip.Trigger render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={side} sideOffset={POPUP_OFFSET.list} className="z-50">
          <BaseTooltip.Popup className="flex items-center gap-2 rounded-sm bg-fill-strong px-2 py-1 text-caption text-on-fill-strong shadow-popover select-none transition-tooltip">
            {label}
            {hotkey && (
              <span className="text-on-fill-strong-secondary">{formatForDisplay(hotkey)}</span>
            )}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
