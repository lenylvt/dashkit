import { useVirtualizer } from "@tanstack/react-virtual";
import type { ReactNode, RefObject } from "react";

// The height of a DataTable row (h-12); rows are fixed, so no measuring is needed.
const ROW_HEIGHT = 48;

type VirtualRowsProps<Row> = {
  rows: ReadonlyArray<Row>;
  scrollRef: RefObject<HTMLDivElement | null>;
  columnCount: number;
  renderRow: (row: Row, index: number) => ReactNode;
};

/**
 * The rows of a long table body that are in view, between two spacer rows that keep the scroll
 * height. Used by DataTable past 100 rows.
 */
export function VirtualRows<Row>({
  rows,
  scrollRef,
  columnCount,
  renderRow,
}: VirtualRowsProps<Row>) {
  // TanStack Virtual returns one mutable instance; the React Compiler would memoize it stale.
  "use no memo";
  // oxlint-disable-next-line react/incompatible-library -- TanStack Virtual is mutable by design; "use no memo" keeps the compiler out of this component
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  });
  const items = virtualizer.getVirtualItems();
  const top = items[0]?.start ?? 0;
  const bottom = virtualizer.getTotalSize() - (items.at(-1)?.end ?? 0);
  return (
    <>
      {top > 0 && (
        <tr aria-hidden style={{ height: top }}>
          <td colSpan={columnCount} />
        </tr>
      )}
      {items.map((item) => {
        const row = rows[item.index];
        return row === undefined ? null : renderRow(row, item.index);
      })}
      {bottom > 0 && (
        <tr aria-hidden style={{ height: bottom }}>
          <td colSpan={columnCount} />
        </tr>
      )}
    </>
  );
}
