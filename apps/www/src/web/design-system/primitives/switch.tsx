import { Switch as BaseSwitch } from "@base-ui/react/switch";
import type { ComponentProps } from "react";

import { cn } from "../foundations/cn";

const LAYOUTS = {
  /** The switch, then its label. */
  inline: "inline-flex items-center gap-3",
  /** A settings row: the label on the left, the switch at the end. */
  row: "flex w-full items-center justify-between gap-4",
  /** The switch alone, named for screen readers: inside a SettingsRow, which shows the label. */
  control: "inline-flex",
} as const;

type SwitchProps = Omit<ComponentProps<typeof BaseSwitch.Root>, "className" | "render"> & {
  /** What is on when the switch is on ("Send read receipts"); always visible. */
  label: string;
  layout?: keyof typeof LAYOUTS;
  className?: string;
};

/**
 * Turns a setting on or off right away. For a choice saved with a form, use Checkbox.
 */
export function Switch({ label, layout = "inline", className, ...props }: SwitchProps) {
  return (
    <label className={cn("text-body select-none", LAYOUTS[layout], className)}>
      {/* Read in the order it shows: the label first in a row, after the switch inline. */}
      {layout === "row" && label}
      {layout === "control" && <span className="sr-only">{label}</span>}
      <BaseSwitch.Root
        {...props}
        className={cn(
          "relative inline-flex h-5 w-8 shrink-0 items-center rounded-full bg-control-off p-0.5 inset-ring inset-ring-control-edge",
          "data-checked:bg-accent-solid data-checked:inset-ring-accent-edge data-disabled:opacity-50",
          // 20px tall, 44px to the touch.
          "after:absolute after:-inset-2 pointer-coarse:after:-inset-3",
        )}
      >
        {/* A CSS transition, not a keyframe: a quick second tap reverses it mid-way. */}
        <BaseSwitch.Thumb className="size-4 rounded-full bg-on-accent shadow-border transition-transform duration-(--duration-moderate) ease-out data-checked:translate-x-3 rtl:data-checked:-translate-x-3 motion-reduce:transition-none" />
      </BaseSwitch.Root>
      {layout === "inline" && label}
    </label>
  );
}
