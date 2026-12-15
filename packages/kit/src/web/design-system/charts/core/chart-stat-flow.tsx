import type { ReactNode } from "react";
import { cn } from "../../foundations/cn";
import { NumberChange } from "../../primitives/number-change";

/** The Intl options a chart's center number takes. */
export interface ChartStatFlowFormat {
  notation?: "standard" | "compact";
  compactDisplay?: "short" | "long";
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  style?: "decimal" | "currency" | "percent" | "unit";
  currency?: string;
  unit?: string;
}

export const defaultChartStatFlowFormat: ChartStatFlowFormat = {
  notation: "standard",
  maximumFractionDigits: 0,
};

export interface ChartStatFlowProps {
  value: number;
  label: string;
  formatOptions?: ChartStatFlowFormat;
  prefix?: string;
  suffix?: string;
  valueClassName?: string;
  labelClassName?: string;
  icon?: ReactNode;
}

/**
 * The number and label in a pie or ring center. bklit animates it with NumberFlow; here it is the
 * design system's NumberChange, so a center reads like every other changing number in the app.
 */
export function ChartStatFlow({
  value,
  label,
  formatOptions = defaultChartStatFlowFormat,
  prefix,
  suffix,
  valueClassName = "text-display font-semibold",
  labelClassName = "text-caption",
  icon,
}: ChartStatFlowProps) {
  return (
    <>
      {icon ? (
        <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-fill">
          {icon}
        </div>
      ) : null}
      <span className={cn("inline-flex text-primary-foreground tabular-nums", valueClassName)}>
        {prefix}
        <NumberChange format={formatOptions} value={value} />
        {suffix}
      </span>
      <span className={cn("mt-0.5 text-tertiary-foreground", labelClassName)}>{label}</span>
    </>
  );
}
