import { Button as BaseButton } from "@base-ui/react/button";
import { useDirection } from "@base-ui/react/direction-provider";
import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import { cn } from "../foundations/cn";
import { ChevronLeftIcon, ChevronRightIcon } from "../foundations/icons";
import {
  addDays,
  addMonths,
  isSameDay,
  monthGrid,
  monthIndex,
  startOfMonth,
  WEEK_START,
} from "./calendar-dates";
import type { DateRange } from "./calendar-dates";
import { IconButton } from "./icon-button";

const monthFormat = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" });
const dayLabelFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "full" });
const weekdayShort = new Intl.DateTimeFormat(undefined, { weekday: "narrow" });
const weekdayLong = new Intl.DateTimeFormat(undefined, { weekday: "long" });
const dayNumber = new Intl.DateTimeFormat(undefined, { day: "numeric" });

type SingleProps = {
  mode?: "single";
  value: Date | null;
  onValueChange: (date: Date) => void;
};

type RangeProps = {
  /** range: two clicks pick a start and an end (a trip, a stay); the days between are shaded. */
  mode: "range";
  value: DateRange;
  onValueChange: (range: DateRange) => void;
};

export type { DateRange };

type CalendarProps = (SingleProps | RangeProps) & {
  /** Names the grid for screen readers ("Due date", "Trip dates"). */
  label: string;
  /** Days that cannot be picked (past dates, weekends); shown dimmed. */
  isDateDisabled?: (date: Date) => boolean;
  /** 2 shows two months side by side from 640px, for ranges that cross a month. */
  months?: 1 | 2;
};

/**
 * A month of days to pick one date or a range from, laid out for the reader's locale (week start,
 * names). Arrow keys move by day and week, Page Up and Page Down by month, Home and End to the
 * week's ends. Inside a form, use DatePicker or DateRangePicker, which open it from a field.
 */
export function Calendar(props: CalendarProps) {
  const { label, isDateDisabled, months = 1 } = props;
  // Read once: rendering stays pure, and "today" only moves on the next mount.
  const [today] = useState(() => new Date());
  const initial = (props.mode === "range" ? props.value.start : props.value) ?? today;
  const [focusedDate, setFocusedDate] = useState(initial);
  const [firstMonth, setFirstMonth] = useState(() => startOfMonth(initial));
  // While a range waits for its end, the day under the pointer or focus previews it.
  const [previewEnd, setPreviewEnd] = useState<Date | null>(null);
  const isRtl = useDirection() === "rtl";
  const titleId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const shouldFocusRef = useRef(false);
  const focusedKey = focusedDate.toDateString();

  // Keyboard moves focus with the date; a click on a month arrow leaves focus on the arrow.
  useEffect(() => {
    if (shouldFocusRef.current) {
      shouldFocusRef.current = false;
      rootRef.current
        ?.querySelector<HTMLButtonElement>('[role="grid"] button[tabindex="0"]')
        ?.focus();
    }
  }, [focusedKey]);

  const showMonth = (date: Date) => {
    const offset = monthIndex(date) - monthIndex(firstMonth);
    if (offset < 0) {
      setFirstMonth(startOfMonth(date));
    } else if (offset > months - 1) {
      setFirstMonth(startOfMonth(addMonths(date, -(months - 1))));
    }
  };

  const moveFocus = (next: Date) => {
    shouldFocusRef.current = true;
    setFocusedDate(next);
    showMonth(next);
    if (props.mode === "range") {
      setPreviewEnd(next);
    }
  };

  const shiftMonths = (count: number) => {
    setFirstMonth(addMonths(firstMonth, count));
    setFocusedDate(addMonths(focusedDate, count));
  };

  const pick = (day: Date) => {
    setFocusedDate(day);
    if (props.mode !== "range") {
      props.onValueChange(day);
      return;
    }
    const { start, end } = props.value;
    // A first click, a new start after a full range, or a day before the start: begin again.
    if (start === null || end !== null || day < start) {
      props.onValueChange({ start: day, end: null });
      return;
    }
    setPreviewEnd(null);
    props.onValueChange({ start, end: day });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const forward = isRtl ? -1 : 1;
    const offsetFromWeekStart = (focusedDate.getDay() - WEEK_START + 7) % 7;
    const moves: Record<string, () => Date> = {
      ArrowRight: () => addDays(focusedDate, forward),
      ArrowLeft: () => addDays(focusedDate, -forward),
      ArrowDown: () => addDays(focusedDate, 7),
      ArrowUp: () => addDays(focusedDate, -7),
      PageDown: () => addMonths(focusedDate, event.shiftKey ? 12 : 1),
      PageUp: () => addMonths(focusedDate, event.shiftKey ? -12 : -1),
      Home: () => addDays(focusedDate, -offsetFromWeekStart),
      End: () => addDays(focusedDate, 6 - offsetFromWeekStart),
    };
    const move = moves[event.key];
    if (move) {
      event.preventDefault();
      moveFocus(move());
    }
  };

  const range =
    props.mode === "range"
      ? {
          start: props.value.start,
          end:
            props.value.end ??
            (props.value.start !== null && previewEnd !== null && previewEnd > props.value.start
              ? previewEnd
              : null),
        }
      : null;

  const monthsShown = Array.from({ length: months }, (_, offset) => addMonths(firstMonth, offset));

  return (
    <div ref={rootRef} className="flex w-fit flex-col gap-2">
      <span id={titleId} aria-live="polite" className="sr-only">
        {monthsShown.map((month) => monthFormat.format(month)).join(", ")}
      </span>
      <div className="flex gap-6">
        {monthsShown.map((month, offset) => {
          const isFirst = offset === 0;
          const isLast = offset === months - 1;
          return (
            // The second month only shows where there is room for it.
            <div
              key={monthIndex(month)}
              className={cn("flex flex-col gap-2", !isFirst && "hidden sm:flex")}
            >
              <div className="flex h-7 items-center justify-between gap-2">
                {isFirst ? (
                  <IconButton
                    icon={ChevronLeftIcon}
                    label="Previous month"
                    size="small"
                    onClick={() => shiftMonths(-1)}
                  />
                ) : (
                  <span className="size-7" />
                )}
                <span aria-hidden className="text-body font-semibold">
                  {monthFormat.format(month)}
                </span>
                {/* On phones the second month hides, so the first carries the next arrow too. */}
                {isLast || isFirst ? (
                  <IconButton
                    icon={ChevronRightIcon}
                    label="Next month"
                    size="small"
                    onClick={() => shiftMonths(1)}
                    className={cn(isFirst && !isLast && "sm:invisible")}
                  />
                ) : (
                  <span className="size-7" />
                )}
              </div>
              <table
                role="grid"
                aria-label={`${label}, ${monthFormat.format(month)}`}
                aria-describedby={titleId}
                onKeyDown={onKeyDown}
                onPointerLeave={() => setPreviewEnd(null)}
                className="border-collapse"
              >
                <thead>
                  <tr>
                    {monthGrid(month)[0]?.map((day) => (
                      <th
                        key={day.getDay()}
                        scope="col"
                        abbr={weekdayLong.format(day)}
                        className="size-control text-caption font-medium text-tertiary-foreground"
                      >
                        {weekdayShort.format(day)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {monthGrid(month).map((week) => (
                    <tr key={week[0]?.toDateString()}>
                      {week.map((day) => {
                        const isOutside = day.getMonth() !== month.getMonth();
                        // Two months side by side would show the same day twice: leave it out.
                        if (isOutside && months > 1) {
                          return <td key={day.toDateString()} role="gridcell" />;
                        }
                        const isStart = range !== null && isSameDay(range.start, day);
                        const isEnd = range !== null && isSameDay(range.end, day);
                        const isBetween =
                          range !== null &&
                          range.start !== null &&
                          range.end !== null &&
                          day > range.start &&
                          day < range.end;
                        const hasBand =
                          range !== null &&
                          range.end !== null &&
                          !isSameDay(range.start, range.end) &&
                          (isStart || isEnd || isBetween);
                        const isSelected =
                          range === null
                            ? isSameDay(props.mode === "range" ? null : props.value, day)
                            : isStart || isEnd;
                        const isDisabled = isDateDisabled?.(day) === true;
                        return (
                          <td
                            key={day.toDateString()}
                            role="gridcell"
                            aria-selected={isSelected || isBetween}
                            className={cn(
                              // The band joins start to end; it rounds off where the range, the week or the month does.
                              hasBand &&
                                "bg-accent-subtle first:rounded-s-full last:rounded-e-full",
                              (isStart || (hasBand && day.getDate() === 1)) && "rounded-s-full",
                              (isEnd ||
                                (hasBand &&
                                  isSameDay(
                                    addDays(day, 1),
                                    addDays(startOfMonth(addMonths(month, 1)), 0),
                                  ))) &&
                                "rounded-e-full",
                            )}
                          >
                            <BaseButton
                              tabIndex={isSameDay(focusedDate, day) ? 0 : -1}
                              aria-label={dayLabelFormat.format(day)}
                              aria-current={isSameDay(today, day) ? "date" : undefined}
                              disabled={isDisabled}
                              focusableWhenDisabled
                              onClick={() => pick(day)}
                              onPointerEnter={() => setPreviewEnd(day)}
                              className={cn(
                                "relative flex size-control items-center justify-center rounded-full text-body tabular-nums select-none pressable",
                                "outline-accent-solid focus-visible:outline-2 focus-visible:-outline-offset-2",
                                isSelected
                                  ? "bg-accent-solid font-medium text-on-accent"
                                  : isBetween
                                    ? "text-accent-text hover:bg-hover"
                                    : "hover:bg-hover",
                                !isSelected &&
                                  !isBetween &&
                                  (isOutside
                                    ? "text-tertiary-foreground"
                                    : "text-primary-foreground"),
                                // Today: a dot under the number, so it reads without color alone.
                                "aria-[current=date]:after:absolute aria-[current=date]:after:bottom-1 aria-[current=date]:after:size-1 aria-[current=date]:after:rounded-full aria-[current=date]:after:bg-current",
                                "data-disabled:opacity-50 data-disabled:hover:bg-transparent",
                              )}
                            >
                              {dayNumber.format(day)}
                            </BaseButton>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>
    </div>
  );
}
