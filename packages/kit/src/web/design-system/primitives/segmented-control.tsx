import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { useId } from "react";
import type { Ref } from "react";

import { cn } from "../foundations/cn";
import { ActivePill, activeLabelClass } from "./active-pill";
import { Icon } from "./icon";
import type { IconGlyph } from "./icon";

/** One segment: its value, label and optional icon. */
export type SegmentedOption<T extends string> = { value: T; label: string; icon?: IconGlyph };

type SegmentedControlProps<T extends string> = {
  /** Names the group for screen readers, such as "View". */
  label: string;
  options: ReadonlyArray<SegmentedOption<T>>;
  value: T;
  onValueChange: (value: T) => void;
  /** The strip, to measure whether every option fits (useFitsInline) before showing a Select instead. */
  ref?: Ref<HTMLDivElement>;
  className?: string;
};

/**
 * Picks one of two to five views or modes that apply at once (List / Grid). The thumb slides to
 * the picked option. For content that changes below it, use Tabs.
 */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onValueChange,
  ref,
  className,
}: SegmentedControlProps<T>) {
  const thumbId = useId();
  return (
    <ToggleGroup
      ref={ref}
      aria-label={label}
      value={[value]}
      onValueChange={(next) => {
        // A pressed segment stays pressed: a single choice can't be emptied.
        const picked = options.find((option) => next.includes(option.value));
        if (picked) {
          onValueChange(picked.value);
        }
      }}
      className={cn(
        "isolate inline-flex h-control shrink-0 items-center rounded-full bg-surface p-1 shadow-border",
        className,
      )}
    >
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <Toggle
            key={option.value}
            value={option.value}
            className={cn(
              "flex h-full items-center gap-1.5 rounded-full px-3.5 text-body font-medium select-none hit-area pressable",
              activeLabelClass(isSelected),
            )}
          >
            {isSelected && <ActivePill layoutId={thumbId} variant="raised" />}
            {option.icon && <Icon icon={option.icon} className="relative" />}
            <span className="relative">{option.label}</span>
          </Toggle>
        );
      })}
    </ToggleGroup>
  );
}
