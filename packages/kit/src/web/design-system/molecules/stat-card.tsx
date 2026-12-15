import { cn } from "../foundations/cn";
import { TrendDownIcon, TrendUpIcon } from "../foundations/icons";
import { Card } from "../primitives/card";
import { Icon } from "../primitives/icon";
import { NumberChange } from "../primitives/number-change";
import { Reveal } from "../primitives/reveal";
import { Skeleton } from "../primitives/skeleton";

const changeFormat = new Intl.NumberFormat(undefined, {
  style: "percent",
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
});

type StatCardProps = {
  /** What is measured ("Active users"). */
  label: string;
  value: number;
  /** Intl options for the value: currency, percent, compact. */
  format?: Intl.NumberFormatOptions;
  /** The change over a period, as a fraction (0.12 is +12%), and that period ("vs last week"). */
  change?: { value: number; period: string };
  /** Which way is good news: up (default, revenue) or down (errors, churn). */
  goodDirection?: "up" | "down";
  isLoading?: boolean;
};

/**
 * One key number of a dashboard: its label, the value in tabular figures (changed digits
 * cross-fade), and its change with an arrow and a color that says whether it is good. Loads
 * through Reveal. Several sit in a grid.
 */
export function StatCard({
  label,
  value,
  format,
  change,
  goodDirection = "up",
  isLoading = false,
}: StatCardProps) {
  const isUp = change !== undefined && change.value > 0;
  const isGood = change !== undefined && change.value !== 0 && isUp === (goodDirection === "up");
  return (
    <Card.Root>
      <Card.Panel padding="compact" className="flex flex-col gap-1">
        <span className="text-caption text-secondary-foreground">{label}</span>
        <Reveal
          isLoading={isLoading}
          label={`Loading ${label}`}
          skeleton={
            <div className="flex flex-col gap-1 py-1.5">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="w-32" />
            </div>
          }
        >
          <div className="flex flex-col gap-1">
            <span className="text-display font-semibold">
              <NumberChange value={value} format={format} />
            </span>
            {change !== undefined && (
              <span className="flex flex-wrap items-center gap-x-1.5 text-caption">
                <span
                  className={cn(
                    "flex items-center gap-1 font-medium tabular-nums",
                    change.value === 0
                      ? "text-secondary-foreground"
                      : isGood
                        ? "text-success-text"
                        : "text-danger-text",
                  )}
                >
                  {change.value !== 0 && <Icon icon={isUp ? TrendUpIcon : TrendDownIcon} />}
                  {changeFormat.format(change.value)}
                </span>
                <span className="text-tertiary-foreground">{change.period}</span>
              </span>
            )}
          </div>
        </Reveal>
      </Card.Panel>
    </Card.Root>
  );
}
