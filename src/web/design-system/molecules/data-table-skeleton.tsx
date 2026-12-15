import { cn } from "../foundations/cn";
import { Skeleton } from "../primitives/skeleton";

const SKELETON_ROWS = 5;

/** Fixed column widths: rows rendered later (scrolling a long table) never resize the columns. */
const WIDTHS = { fill: undefined, small: "w-32", medium: "w-48" } as const;

/** What DataTable needs to know of a column to lay it out. */
export type DataTableColumnLayout = {
  id: string;
  header: string;
  /** end for numbers and dates, so their digits line up. */
  align?: "start" | "end";
  /** wide: hidden under 640px, for columns that are nice to have. */
  priority?: "always" | "wide";
  /** fill (default) shares the space left; small fits a date or a badge, medium a name. */
  width?: keyof typeof WIDTHS;
};

/** The columns' widths, shared by the table and its skeleton so both line up. */
export function ColumnWidths({
  columns,
  hasSelection,
  hasRowActions,
}: {
  columns: ReadonlyArray<DataTableColumnLayout>;
  hasSelection: boolean;
  hasRowActions: boolean;
}) {
  return (
    <colgroup>
      {hasSelection && <col className="w-12" />}
      {columns.map((column) => (
        <col
          key={column.id}
          className={cn(
            WIDTHS[column.width ?? "fill"],
            column.priority === "wide" && "hidden sm:table-column",
          )}
        />
      ))}
      {hasRowActions && <col className="w-12" />}
    </colgroup>
  );
}

/** The class of a DataTable cell, shared by the table and its skeleton so both line up. */
export function cellClass(
  align: "start" | "end" = "start",
  priority: "always" | "wide" = "always",
) {
  return cn(
    "px-3 whitespace-nowrap",
    // Header cells center by default in browsers; every cell states its side.
    align === "end" ? "text-end tabular-nums" : "text-start",
    priority === "wide" && "hidden sm:table-cell",
  );
}

type DataTableSkeletonProps = {
  columns: ReadonlyArray<DataTableColumnLayout>;
  hasSelection: boolean;
  hasRowActions: boolean;
};

/**
 * The loading state of a DataTable, shaped like it: the count row, the header as plain text (never
 * live controls while loading) and five rows of skeletons. Internal to DataTable.
 */
export function DataTableSkeleton({
  columns,
  hasSelection,
  hasRowActions,
}: DataTableSkeletonProps) {
  const columnCount = columns.length + (hasSelection ? 1 : 0) + (hasRowActions ? 1 : 0);
  return (
    <div inert className="flex flex-col gap-2">
      <div className="min-h-control" />
      <table className="w-full table-fixed border-collapse sm:min-w-120">
        <ColumnWidths columns={columns} hasSelection={hasSelection} hasRowActions={hasRowActions} />
        <thead>
          <tr className="h-10 border-b border-divider text-start text-caption text-secondary-foreground">
            {hasSelection && <th />}
            {columns.map((column) => (
              <th
                key={column.id}
                className={cn(cellClass(column.align, column.priority), "font-medium")}
              >
                {column.header}
              </th>
            ))}
            {hasRowActions && <th />}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <tr key={index} className="h-12 border-b border-divider">
              {Array.from({ length: columnCount }, (_, cellIndex) => (
                <td key={cellIndex} className="px-3">
                  <Skeleton className="w-full max-w-24" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
