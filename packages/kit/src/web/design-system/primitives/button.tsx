import { Button as BaseButton } from "@base-ui/react/button";
import { useFormatForAria } from "@tanstack/react-hotkeys";
import type { ComponentProps } from "react";

import { cn } from "../foundations/cn";
import { CheckIcon, SpinnerIcon } from "../foundations/icons";
import { Icon } from "./icon";
import { LiveRegion } from "./live-region";
import type { IconGlyph } from "./icon";
import { Shortcut } from "./shortcut";
import { TextSwap } from "./text-swap";
import { Tooltip } from "./tooltip";

const VARIANTS = {
  primary:
    "bg-linear-to-b from-accent-highlight to-accent-solid text-on-accent shadow-accent hover:from-accent-solid hover:to-accent-edge",
  secondary: "bg-surface text-primary-foreground shadow-border hover:shadow-border-hover",
  ghost: "text-primary-foreground hover:bg-hover",
  danger: "bg-danger-solid text-on-accent hover:bg-danger-solid-hover",
} as const;

const SIZES = {
  default: { base: "h-control px-4 text-body", icon: "ps-3.5", trailingIcon: "pe-3.5" },
  /** Inside dense UI that sets its own text role, such as a table's sortable header. */
  small: { base: "h-7 px-3 text-caption", icon: "ps-2.5", trailingIcon: "pe-2.5" },
} as const;

/** The role of a button: primary, secondary, ghost or danger. */
export type ButtonVariant = keyof typeof VARIANTS;
/** idle: the label; pending: a spinner and pendingLabel; success: a check and successLabel. */
export type ButtonStatus = "idle" | "pending" | "success";

type Hotkey = ComponentProps<typeof Shortcut>["hotkey"];

type ButtonProps = Omit<ComponentProps<typeof BaseButton>, "className" | "render"> & {
  variant?: ButtonVariant;
  /** default: every control height. small: inside a table header or another dense row. */
  size?: keyof typeof SIZES;
  /** A leading icon; the label stays visible. For an icon alone, use IconButton. */
  icon?: IconGlyph;
  /** A trailing icon, such as an arrow for "continue". */
  trailingIcon?: IconGlyph;
  /** The shortcut that runs the same action: shown as key caps and announced (aria-keyshortcuts). */
  hotkey?: Hotkey;
  /** Async work: "pending" shows pendingLabel ("Saving…"), "success" shows successLabel ("Saved"). */
  status?: ButtonStatus;
  pendingLabel?: string;
  successLabel?: string;
  /** Why the button is disabled; shown in a tooltip, and the button stays focusable to read it. */
  disabledReason?: string;
  /** Placement only: margin, width, flex or grid. Looks are variants. */
  className?: string;
};

/**
 * Runs an action. For navigation use Link. Primary is the one main action of a view; secondary
 * the others; ghost for toolbars and rows; danger for what deletes. Async work sets status, so the
 * label swaps in place ("Save" → "Saving…" → "Saved").
 */
export function Button({
  variant = "secondary",
  size = "default",
  icon,
  trailingIcon,
  hotkey,
  status = "idle",
  pendingLabel,
  successLabel,
  disabledReason,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  const formatForAria = useFormatForAria();
  const isPending = status === "pending";
  const button = (
    <BaseButton
      aria-keyshortcuts={hotkey ? formatForAria(hotkey) : undefined}
      aria-busy={isPending || undefined}
      {...props}
      // Pending stays focusable, so focus is not lost while the request runs.
      disabled={disabled === true || isPending}
      focusableWhenDisabled={isPending || disabledReason !== undefined}
      className={cn(
        "inline-grid shrink-0 items-center justify-center rounded-full font-medium whitespace-nowrap select-none",
        SIZES[size].base,
        // Optically, an icon has more air than text: its side gets less padding.
        icon && SIZES[size].icon,
        trailingIcon && SIZES[size].trailingIcon,
        // Key caps sit closer to the edge, like a nested shape.
        hotkey && "pe-1.5 pointer-coarse:pe-4",
        "hit-area pressable",
        disabled === true && "opacity-50",
        VARIANTS[variant],
        className,
      )}
    >
      <TextSwap.State isShown={status === "idle"}>
        {icon && <Icon icon={icon} />}
        {children}
        {trailingIcon && <Icon icon={trailingIcon} />}
        {/* Touch screens have no keyboard: the caps would only take room. */}
        {hotkey && <Shortcut hotkey={hotkey} className="ms-1 pointer-coarse:hidden" />}
      </TextSwap.State>
      {pendingLabel !== undefined && (
        <TextSwap.State isShown={isPending}>
          <Icon icon={SpinnerIcon} className="motion-safe:animate-spin" />
          {pendingLabel}
        </TextSwap.State>
      )}
      {successLabel !== undefined && (
        <TextSwap.State isShown={status === "success"}>
          <Icon icon={CheckIcon} />
          {successLabel}
        </TextSwap.State>
      )}
      {/* Always mounted, so the change from "Saving…" to "Saved" is announced. */}
      <LiveRegion>
        {(isPending ? pendingLabel : status === "success" ? successLabel : undefined) ?? ""}
      </LiveRegion>
    </BaseButton>
  );
  return disabledReason !== undefined && disabled === true ? (
    <Tooltip label={disabledReason}>{button}</Tooltip>
  ) : (
    button
  );
}
