import { Button as BaseButton } from "@base-ui/react/button";
import { useId } from "react";

import { cn } from "../foundations/cn";
import { formatNumber } from "../foundations/format-number";
import { ChevronLeftIcon, ChevronRightIcon } from "../foundations/icons";
import { ActivePill, activeLabelClass } from "./active-pill";
import { IconButton } from "./icon-button";
import { Tooltip } from "./tooltip";

type PaginationProps = {
  /** The current page, from 1. Keep it in the URL's search params. */
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  /** Names the navigation ("Pages of results"). */
  label?: string;
  className?: string;
};

/** First, last, the current page and its neighbours; gaps become an ellipsis. */
function visiblePages(page: number, pageCount: number) {
  const pages = new Set([1, pageCount, page - 1, page, page + 1]);
  const sorted = [...pages].filter((n) => n >= 1 && n <= pageCount).sort((a, b) => a - b);
  return sorted.flatMap((n, index) => {
    const previous = sorted[index - 1];
    return previous !== undefined && n - previous > 1 ? ["gap" as const, n] : [n];
  });
}

/**
 * Moves between pages of results: previous and next, and the page numbers on wider screens, where
 * a pill slides to the current one. Use it under a DataTable or List that is not virtualized.
 */
export function Pagination({
  page,
  pageCount,
  onPageChange,
  label = "Pagination",
  className,
}: PaginationProps) {
  const pillId = useId();
  const isFirst = page <= 1;
  const isLast = page >= pageCount;
  return (
    <nav aria-label={label} className={cn("flex items-center justify-between gap-2", className)}>
      <Tooltip label={isFirst ? "Already on the first page" : "Previous page"}>
        <IconButton
          icon={ChevronLeftIcon}
          label="Previous page"
          disabled={isFirst}
          focusableWhenDisabled
          onClick={() => onPageChange(page - 1)}
        />
      </Tooltip>
      {/* Phones get the position in words; the numbers need room. */}
      <span className="text-caption text-secondary-foreground tabular-nums sm:hidden">
        Page {formatNumber(page)} of {formatNumber(pageCount)}
      </span>
      <ul className="isolate hidden items-center gap-1 sm:flex">
        {visiblePages(page, pageCount).map((entry, index) =>
          entry === "gap" ? (
            <li
              key={`gap-${index}`}
              aria-hidden
              className="w-6 text-center text-tertiary-foreground"
            >
              …
            </li>
          ) : (
            <li key={entry}>
              <BaseButton
                aria-current={entry === page ? "page" : undefined}
                aria-label={`Page ${formatNumber(entry)}`}
                onClick={() => onPageChange(entry)}
                className={cn(
                  "relative flex size-control items-center justify-center rounded-full text-body font-medium tabular-nums select-none hit-area pressable",
                  activeLabelClass(entry === page),
                )}
              >
                {entry === page && <ActivePill layoutId={pillId} />}
                {formatNumber(entry)}
              </BaseButton>
            </li>
          ),
        )}
      </ul>
      <Tooltip label={isLast ? "Already on the last page" : "Next page"}>
        <IconButton
          icon={ChevronRightIcon}
          label="Next page"
          disabled={isLast}
          focusableWhenDisabled
          onClick={() => onPageChange(page + 1)}
        />
      </Tooltip>
    </nav>
  );
}
