import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { useId } from "react";

import { cn } from "../foundations/cn";

/** One choice of a RadioGroup, with an optional line of description. */
export type RadioOption<T extends string> = { value: T; label: string; description?: string };

type RadioGroupProps<T extends string> = {
  /** The visible question, such as "Delivery speed". */
  label: string;
  options: ReadonlyArray<RadioOption<T>>;
  value: T | null;
  onValueChange: (value: T) => void;
  name?: string;
  className?: string;
};

/**
 * Picks one of a few options that need a line each, with a description (shipping speed, plan).
 * For a short list in a field, use Select; for two to five views that apply at once, SegmentedControl.
 */
export function RadioGroup<T extends string>({
  label,
  options,
  value,
  onValueChange,
  name,
  className,
}: RadioGroupProps<T>) {
  const labelId = useId();
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div id={labelId} className="text-body font-medium">
        {label}
      </div>
      <BaseRadioGroup
        aria-labelledby={labelId}
        name={name}
        value={value}
        onValueChange={(next) => {
          const picked = options.find((option) => option.value === next);
          if (picked) {
            onValueChange(picked.value);
          }
        }}
        className="flex flex-col gap-3"
      >
        {options.map((option) => (
          <label key={option.value} className="flex items-start gap-3 text-body select-none">
            {/* In a box the height of the label's line, so both stay aligned. */}
            <span className="flex h-5 shrink-0 items-center">
              <Radio.Root
                value={option.value}
                className="relative flex size-5 items-center justify-center rounded-full bg-surface shadow-border inset-ring inset-ring-control-edge data-checked:bg-accent-solid data-checked:inset-ring-0 data-checked:shadow-accent data-disabled:opacity-50 after:absolute after:-inset-2 pointer-coarse:after:-inset-3"
              >
                <Radio.Indicator className="size-2 rounded-full bg-on-accent transition-[scale,opacity] duration-(--duration-fast) ease-out data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:data-ending-style:scale-0 motion-safe:data-starting-style:scale-0" />
              </Radio.Root>
            </span>
            <span className="flex flex-col gap-0.5">
              {option.label}
              {option.description !== undefined && (
                <span className="text-caption text-secondary-foreground text-pretty">
                  {option.description}
                </span>
              )}
            </span>
          </label>
        ))}
      </BaseRadioGroup>
    </div>
  );
}
