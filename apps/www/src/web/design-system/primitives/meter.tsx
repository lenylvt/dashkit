import { Meter as BaseMeter } from "@base-ui/react/meter";

import { cn } from "../foundations/cn";
import { TRACK, TRACK_FILL } from "../foundations/track";

type MeterProps = {
  /** What is measured, such as "Storage used". */
  label: string;
  value: number;
  min?: number;
  max?: number;
  /** How the value reads, such as { style: "percent" }; in the user's locale. */
  format?: Intl.NumberFormatOptions;
  className?: string;
};

/** A measurement within a known range (storage, quota). For a task under way, use Progress. */
export function Meter({ label, value, min = 0, max = 100, format, className }: MeterProps) {
  return (
    <BaseMeter.Root
      value={value}
      min={min}
      max={max}
      format={format}
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      <div className="flex items-center justify-between gap-4 text-body">
        <BaseMeter.Label title={label} className="min-w-0 truncate font-medium">
          {label}
        </BaseMeter.Label>
        <BaseMeter.Value className="text-secondary-foreground tabular-nums" />
      </div>
      <BaseMeter.Track className={cn(TRACK, "overflow-hidden")}>
        <BaseMeter.Indicator className={TRACK_FILL} />
      </BaseMeter.Track>
    </BaseMeter.Root>
  );
}
