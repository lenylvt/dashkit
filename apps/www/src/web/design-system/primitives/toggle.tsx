import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import type { ComponentProps } from "react";

import { cn } from "../foundations/cn";
import { Icon } from "./icon";
import type { IconGlyph } from "./icon";
import { Tooltip } from "./tooltip";

type ToggleProps = Omit<ComponentProps<typeof BaseToggle>, "className" | "render" | "children"> & {
  icon: IconGlyph;
  /** Named for its on state ("Bold", "Pin"), announced with aria-pressed. */
  label: string;
  className?: string;
};

/**
 * A button that stays pressed, such as Bold or Pin. For several related toggles use ToggleGroup;
 * for a setting, Switch.
 */
export function Toggle({ icon, label, className, ...props }: ToggleProps) {
  return (
    <Tooltip label={label}>
      <BaseToggle
        {...props}
        aria-label={label}
        className={cn(
          "inline-flex size-control shrink-0 items-center justify-center rounded-full text-secondary-foreground select-none",
          "hover:bg-hover hover:text-primary-foreground data-pressed:bg-selected data-pressed:text-primary-foreground",
          "hit-area pressable data-disabled:opacity-50",
          className,
        )}
      >
        <Icon icon={icon} />
      </BaseToggle>
    </Tooltip>
  );
}
