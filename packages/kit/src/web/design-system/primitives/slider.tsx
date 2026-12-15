import { Slider as BaseSlider } from "@base-ui/react/slider";

import { cn } from "../foundations/cn";
import { TRACK, TRACK_FILL } from "../foundations/track";

type SliderProps = {
  /** The visible name of the value, such as "Volume". */
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** How the value reads next to the label, such as { style: "percent" }; in the user's locale. */
  format?: Intl.NumberFormatOptions;
  className?: string;
};

/** Picks a number in a range by dragging or with the arrow keys; the value shows by its label. */
export function Slider({
  label,
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  format,
  className,
}: SliderProps) {
  return (
    <BaseSlider.Root
      value={value}
      min={min}
      max={max}
      step={step}
      format={format}
      onValueChange={(next) => {
        if (typeof next === "number") {
          onValueChange(next);
        }
      }}
      className={cn("flex w-full flex-col gap-1", className)}
    >
      <div className="flex items-center justify-between gap-4 text-body">
        <BaseSlider.Label className="font-medium">{label}</BaseSlider.Label>
        <BaseSlider.Value className="text-secondary-foreground tabular-nums" />
      </div>
      <BaseSlider.Control className="flex h-control w-full touch-none items-center select-none">
        <BaseSlider.Track className={TRACK}>
          <BaseSlider.Indicator className={TRACK_FILL} />
          <BaseSlider.Thumb // Its edge reaches 3:1 against the surface: the thumb is what the hand looks for.
            className="size-3.5 rotate-45 rounded-xs bg-on-accent shadow-border-hover inset-ring inset-ring-control-edge outline-accent-solid has-focus-visible:outline-2 has-focus-visible:outline-offset-2 after:absolute after:-inset-2 pointer-coarse:after:-inset-4"
          />
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}
