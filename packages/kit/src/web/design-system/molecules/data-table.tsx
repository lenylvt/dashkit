import { useRef } from "react";
import type { ReactNode } from "react";

import { cn } from "../foundations/cn";
import { ArrowDownIcon, ArrowUpIcon, SortIcon } from "../foundations/icons";
import { Button } from "../primitives/button";
import { formatNumber } from "../foundations/format-number";
import { Checkbox } from "../primitives/checkbox";
import { LiveRegion } from "../primitives/live-region";
import { NumberChange } from "../primitives/number-change";
import { Reveal } from "../primitives/reveal";
import { ColumnWidths, DataTableSkeleton, cellClass } from "./data-table-skeleton";
import type { DataTableColumnLayout } from "./data-table-skeleton";
import { VirtualRows } from "./virtual-rows";

/** One column: its header, how a row renders in it, and how rows compare when sorted by it. */
export type DataTableColumn<Row> = DataTableColumnLayout & {
  cell: (row: Row) => ReactNode;
  /** Makes the column sortable: the value rows are compared by. */
  sortValue?: (row: Row) => string | number;
};

/** The sorted column and its direction; keep it in the URL's search params. */
export type DataTableSort = { columnId: string; direction: "ascending" | "descending" };

/** loading shows skeleton rows, error the error view, ready the rows or the empty view. */
export type DataTableStatus = "loading" | "error" | "ready";

// Past this many rows only the visible ones render (TanStack Virtual).
const VIRTUAL_FROM = 100;

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
const pluralRules = new Intl.PluralRules();

type DataTableProps<Row> = {
  /** What the table holds, as a caption for screen readers ("Pages"). */
  label: string;
  /** The rows' noun, for the count above the table: { one: "page", other: "pages" }. */
  itemName: { one: string; other: string };
  columns: ReadonlyArray<DataTableColumn<Row>>;
  rows: ReadonlyArray<Row>;
  /** All the matching rows when rows is one page of them, for the count above the table. */
  totalCount?: number;
  getRowId: (row: Row) => string;
  /** The row's name, for its checkbox ("Select Pricing") and announcements. */
  getRowLabel: (row: Row) => string;
  status?: DataTableStatus;
  /** An EmptyState saying what belongs here, with the action that adds it. */
  empty: ReactNode;
  /** An EmptyState saying what went wrong, with a retry. */
  error: ReactNode;
  sort?: DataTableSort;
  /** Makes the columns with a sortValue sortable. */
  onSortChange?: (sort: DataTableSort) => void;
  /** Makes rows selectable, with a checkbox each and one for all. */
  selectedIds?: ReadonlySet<string>;
  onSelectionChange?: (ids: Set<string>) => void;
  /** Buttons for the selected rows, shown above the table while some are selected. */
  bulkActions?: (ids: ReadonlyArray<string>) => ReactNode;
  /** A Menu (with an IconButton trigger) for one row, in the last column. */
  rowActions?: (row: Row) => ReactNode;
};

function sortRows<Row>(
  rows: ReadonlyArray<Row>,
  columns: ReadonlyArray<DataTableColumn<Row>>,
  sort: DataTableSort | undefined,
) {
  const sortValue = columns.find((column) => column.id === sort?.columnId)?.sortValue;
  if (!sort || !sortValue) {
    return rows;
  }
  const sign = sort.direction === "ascending" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const left = sortValue(a);
    const right = sortValue(b);
    const order =
      typeof left === "number" && typeof right === "number"
        ? left - right
        : collator.compare(String(left), String(right));
    return order * sign;
  });
}

/**
 * A table of records: sortable columns, row selection with bulk actions, a menu per row, and the
 * four states of a data view (skeleton rows, empty, error, rows). Past 100 rows it renders only
 * what is visible. For a few rows with a name and details, use List.
 */
export function DataTable<Row>({
  label,
  itemName,
  columns,
  rows,
  totalCount,
  getRowId,
  getRowLabel,
  status = "ready",
  empty,
  error,
  sort,
  onSortChange,
  selectedIds,
  onSelectionChange,
  bulkActions,
  rowActions,
}: DataTableProps<Row>) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const sortedRows = sortRows(rows, columns, sort);
  const isSelectable = selectedIds !== undefined && onSelectionChange !== undefined;
  const selectedCount = isSelectable
    ? rows.filter((row) => selectedIds.has(getRowId(row))).length
    : 0;
  const isVirtual = rows.length > VIRTUAL_FROM;
  const columnCount = columns.length + (isSelectable ? 1 : 0) + (rowActions ? 1 : 0);

  const toggleRow = (id: string, isChecked: boolean) => {
    if (!isSelectable) {
      return;
    }
    const next = new Set(selectedIds);
    if (isChecked) {
      next.add(id);
    } else {
      next.delete(id);
    }
    onSelectionChange(next);
  };

  const header = (
    <thead className={cn(isVirtual && "sticky top-0 z-10 bg-page")}>
      <tr
        aria-rowindex={isVirtual ? 1 : undefined}
        className="h-10 border-b border-divider text-start text-caption text-secondary-foreground"
      >
        {isSelectable && (
          <th scope="col" className="ps-3">
            <Checkbox
              label="Select all rows"
              labelVisibility="hidden"
              checked={rows.length > 0 && selectedCount === rows.length}
              indeterminate={selectedCount > 0 && selectedCount < rows.length}
              onCheckedChange={(isChecked) =>
                onSelectionChange(isChecked ? new Set(rows.map(getRowId)) : new Set())
              }
            />
          </th>
        )}
        {columns.map((column) => {
          const isSorted = sort?.columnId === column.id;
          const canSort = column.sortValue !== undefined && onSortChange !== undefined;
          return (
            <th
              key={column.id}
              scope="col"
              aria-sort={canSort ? (isSorted ? sort.direction : "none") : undefined}
              className={cn(cellClass(column.align, column.priority), "font-medium")}
            >
              {canSort ? (
                <Button
                  variant="ghost"
                  size="small"
                  trailingIcon={
                    !isSorted
                      ? SortIcon
                      : sort.direction === "ascending"
                        ? ArrowUpIcon
                        : ArrowDownIcon
                  }
                  onClick={() =>
                    onSortChange({
                      columnId: column.id,
                      direction:
                        isSorted && sort.direction === "ascending" ? "descending" : "ascending",
                    })
                  }
                  // Pulled out by its padding, so the label lines up with the cells below.
                  className="-ms-3 -me-2.5"
                >
                  {column.header}
                </Button>
              ) : (
                column.header
              )}
            </th>
          );
        })}
        {rowActions && (
          <th scope="col">
            <span className="sr-only">Actions</span>
          </th>
        )}
      </tr>
    </thead>
  );

  const renderRow = (row: Row, index: number) => {
    const id = getRowId(row);
    const isSelected = isSelectable && selectedIds.has(id);
    return (
      <tr
        key={id}
        aria-rowindex={isVirtual ? index + 2 : undefined}
        data-selected={isSelected || undefined}
        className="h-12 border-b border-divider text-body data-selected:bg-selected"
      >
        {isSelectable && (
          <td className="ps-3">
            <Checkbox
              label={`Select ${getRowLabel(row)}`}
              labelVisibility="hidden"
              checked={isSelected}
              onCheckedChange={(isChecked) => toggleRow(id, isChecked)}
            />
          </td>
        )}
        {columns.map((column) => (
          <td key={column.id} className={cn(cellClass(column.align, column.priority), "truncate")}>
            {column.cell(row)}
          </td>
        ))}
        {rowActions && <td className="pe-2 text-end">{rowActions(row)}</td>}
      </tr>
    );
  };

  const content =
    status === "error" ? (
      <div role="alert">{error}</div>
    ) : rows.length === 0 ? (
      empty
    ) : (
      <div className="flex flex-col gap-2">
        <div className="flex min-h-control flex-wrap items-center justify-between gap-2 px-3">
          <span className="text-caption text-secondary-foreground tabular-nums">
            <NumberChange value={selectedCount > 0 ? selectedCount : (totalCount ?? rows.length)} />{" "}
            {selectedCount > 0
              ? "selected"
              : pluralRules.select(totalCount ?? rows.length) === "one"
                ? itemName.one
                : itemName.other}
          </span>
          {selectedCount > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {bulkActions?.(rows.map(getRowId).filter((id) => selectedIds?.has(id)))}
              <Button variant="ghost" onClick={() => onSelectionChange?.(new Set())}>
                Clear selection
              </Button>
            </div>
          )}
        </div>
        <div
          ref={scrollRef}
          // Reachable by keyboard, so a table wider or taller than its box can be scrolled.
          role="region"
          aria-label={label}
          tabIndex={0}
          className={cn(
            "overflow-x-auto overscroll-x-contain",
            isVirtual && "max-h-128 overflow-y-auto",
          )}
        >
          <table
            aria-rowcount={isVirtual ? rows.length + 1 : undefined}
            // Fixed layout: the widths come from the columns, never from the rows on screen.
            className="w-full table-fixed border-collapse sm:min-w-120"
          >
            <caption className="sr-only">{label}</caption>
            <ColumnWidths
              columns={columns}
              hasSelection={isSelectable}
              hasRowActions={rowActions !== undefined}
            />
            {header}
            <tbody>
              {isVirtual ? (
                <VirtualRows
                  rows={sortedRows}
                  scrollRef={scrollRef}
                  columnCount={columnCount}
                  renderRow={renderRow}
                />
              ) : (
                sortedRows.map(renderRow)
              )}
            </tbody>
          </table>
        </div>
      </div>
    );

  return (
    <>
      {/* Always mounted, so selecting rows is announced. */}
      <LiveRegion>{selectedCount > 0 ? `${formatNumber(selectedCount)} selected` : ""}</LiveRegion>
      <Reveal
        isLoading={status === "loading"}
        label={`Loading ${itemName.other}`}
        skeleton={
          <DataTableSkeleton
            columns={columns}
            hasSelection={isSelectable}
            hasRowActions={rowActions !== undefined}
          />
        }
      >
        {content}
      </Reveal>
    </>
  );
}
