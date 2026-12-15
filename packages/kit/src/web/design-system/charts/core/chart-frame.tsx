import { useState } from "react";
import type { ReactNode } from "react";

import { formatDay } from "../../foundations/format-date";
import { formatNumber } from "../../foundations/format-number";
import { Card } from "../../primitives/card";
import { SegmentedControl } from "../../primitives/segmented-control";

/** One column of a chart's table view: the row key it reads and its header. */
export type ChartTableColumn = { key: string; label: string };

type ChartView = "chart" | "table";

const VIEWS = [
  { value: "chart", label: "Chart" },
  { value: "table", label: "Table" },
] as const;

type ChartFrameProps = {
  title: string;
  description?: string;
  /** The rows the chart draws, and the columns to show them in when the table view is picked. */
  columns: ReadonlyArray<ChartTableColumn>;
  rows: ReadonlyArray<Record<string, unknown>>;
  /** The chart, and its legend when it has two series or more. */
  children: ReactNode;
  /**
   * "wide" keeps the chart at least 480px wide and scrolls it sideways in narrow cards, for charts whose labels
   * would collide (sankey, waterfall). Default "fit": the chart takes the card's width.
   */
  minWidth?: "fit" | "wide";
  className?: string;
};

function formatCell(value: unknown) {
  if (typeof value === "number") {
    return formatNumber(value);
  }
  if (value instanceof Date) {
    return formatDay(value);
  }
  return typeof value === "string" ? value : "";
}

/**
 * A chart in a card with its title and a Chart / Table switch: the table holds the same numbers, for
 * screen readers, colour-blind readers and anyone who wants the exact values.
 */
export function ChartFrame({
  title,
  description,
  columns,
  rows,
  children,
  minWidth = "fit",
  className,
}: ChartFrameProps) {
  const [view, setView] = useState<ChartView>("chart");
  return (
    <Card.Root className={className}>
      <Card.Panel resize="animate">
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-0.5">
              <h3 className="text-subtitle font-semibold text-balance text-primary-foreground">
                {title}
              </h3>
              {description ? (
                <p className="text-caption text-pretty text-secondary-foreground">{description}</p>
              ) : null}
            </div>
            <SegmentedControl
              label={`${title} view`}
              options={VIEWS}
              value={view}
              onValueChange={setView}
            />
          </div>
          {view === "chart" && minWidth === "wide" ? (
            // Focusable, so keyboard users can scroll it; named, so the region says what it holds.
            <div
              aria-label={`${title} chart`}
              className="overflow-x-auto"
              role="region"
              tabIndex={0}
            >
              <div className="min-w-120">{children}</div>
            </div>
          ) : null}
          {view === "chart" && minWidth === "fit" ? children : null}
          {view === "table" ? (
            <table className="w-full text-body tabular-nums">
              <caption className="sr-only">{title}</caption>
              <thead>
                <tr>
                  {columns.map((column, index) => (
                    <th
                      key={column.key}
                      scope="col"
                      className={
                        index === 0
                          ? "pb-2 text-start text-caption font-medium text-secondary-foreground"
                          : "pb-2 text-end text-caption font-medium text-secondary-foreground"
                      }
                    >
                      {column.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rowIndex) => (
                  // Rows are the chart's points in order; they have no id of their own.
                  <tr key={rowIndex} className="border-t border-divider">
                    {columns.map((column, index) =>
                      index === 0 ? (
                        <th
                          key={column.key}
                          scope="row"
                          className="py-2 text-start font-normal text-primary-foreground"
                        >
                          {formatCell(row[column.key])}
                        </th>
                      ) : (
                        <td key={column.key} className="py-2 text-end text-primary-foreground">
                          {formatCell(row[column.key])}
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
        </div>
      </Card.Panel>
    </Card.Root>
  );
}
