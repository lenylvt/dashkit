import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";

import { cn } from "../foundations/cn";
import { Icon } from "./icon";
import type { IconGlyph } from "./icon";
import { Tooltip } from "./tooltip";

/** One toggle of a ToggleGroup: its value, the label it announces and its icon. */
export type ToggleOption<T extends string> = { value: T; label: string; icon: IconGlyph };

type ToggleGroupProps<T extends string> = {
  /** Names the group, such as "Text style". */
  label: string;
  options: ReadonlyArray<ToggleOption<T>>;
  value: ReadonlyArray<T>;
  onValueChange: (value: Array<T>) => void;
  className?: string;
};

/**
 * Several icon toggles that can be on together (Bold, Italic, Underline). For one choice among
 * views, use SegmentedControl.
 */
export function ToggleGroup<T extends string>({
  label,
  options,
  value,
  onValueChange,
  className,
}: ToggleGroupProps<T>) {
  return (
    <BaseToggleGroup
      aria-label={label}
      multiple
      value={[...value]}
      onValueChange={(next) =>
        onValueChange(
          options.filter((option) => next.includes(option.value)).map((option) => option.value),
        )
      }
      className={cn(
        // On touch each toggle reaches 44px; the gap keeps neighbouring hit areas apart.
        "inline-flex items-center gap-0.5 rounded-full bg-surface p-1 shadow-border pointer-coarse:gap-4",
        className,
      )}
    >
      {options.map((option) => (
        <Tooltip key={option.value} label={option.label}>
          <BaseToggle
            value={option.value}
            aria-label={option.label}
            className="inline-flex size-7 items-center justify-center rounded-full text-secondary-foreground select-none hit-area pressable hover:bg-hover hover:text-primary-foreground data-disabled:opacity-50 data-pressed:bg-selected data-pressed:text-primary-foreground"
          >
            <Icon icon={option.icon} />
          </BaseToggle>
        </Tooltip>
      ))}
    </BaseToggleGroup>
  );
}
