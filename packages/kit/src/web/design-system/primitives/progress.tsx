import { Progress as BaseProgress } from "@base-ui/react/progress";

import { cn } from "../foundations/cn";
import { TRACK, TRACK_FILL } from "../foundations/track";

type ProgressProps = {
  /** What is in progress, such as "Uploading invoice.pdf". */
  label: string;
  /** From 0 to max; null while the amount is unknown. */
  value: number | null;
  max?: number;
  className?: string;
};

/** How far a task has gone. For a measurement that is not a task (storage used), use Meter. */
export function Progress({ label, value, max = 100, className }: ProgressProps) {
  return (
    <BaseProgress.Root
      value={value}
      max={max}
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      <div className="flex items-center justify-between gap-4 text-body">
        <BaseProgress.Label title={label} className="min-w-0 truncate font-medium">
          {label}
        </BaseProgress.Label>
        <BaseProgress.Value className="text-secondary-foreground tabular-nums" />
      </div>
      <BaseProgress.Track className={cn(TRACK, "overflow-hidden")}>
        <BaseProgress.Indicator // No width transition: width is layout, so the bar steps to each new value.
          className={cn(
            TRACK_FILL,
            "data-indeterminate:w-1/3 motion-safe:data-indeterminate:animate-pulse",
          )}
        />
      </BaseProgress.Track>
    </BaseProgress.Root>
  );
}
