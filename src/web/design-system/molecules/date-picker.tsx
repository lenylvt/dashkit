import { Popover as BasePopover } from "@base-ui/react/popover";
import { useId, useRef, useState } from "react";

import { cn } from "../foundations/cn";
import { FIELD_TRIGGER } from "../foundations/field-surface";
import { formatDay, formatDayRange } from "../foundations/format-date";
import { CalendarIcon } from "../foundations/icons";
import { POPUP_OFFSET } from "../foundations/popup-offset";
import { Calendar } from "../primitives/calendar";
import type { DateRange } from "../primitives/calendar";
import { Icon } from "../primitives/icon";

type SingleProps = {
  mode?: "single";
  value: Date | null;
  onValueChange: (date: Date) => void;
};

type RangeProps = {
  /** range: a start and an end (a flight out and back, a stay), on two months side by side. */
  mode: "range";
  value: DateRange;
  onValueChange: (range: DateRange) => void;
};

type DatePickerProps = (SingleProps | RangeProps) & {
  /** The visible label above the field ("Due date", "Trip dates"). */
  label: string;
  /** Shown until a date is picked ("Pick a date", "Pick your dates"). */
  placeholder?: string;
  isDateDisabled?: (date: Date) => boolean;
  className?: string;
};

function describeValue(props: SingleProps | RangeProps) {
  if (props.mode !== "range") {
    return props.value === null ? null : formatDay(props.value);
  }
  const { start, end } = props.value;
  if (start === null) {
    return null;
  }
  return end === null ? `${formatDay(start)} – …` : formatDayRange(start, end);
}

/**
 * A date or a range of dates in a form: a field showing the value in the reader's locale, opening
 * a Calendar. It closes once the date, or the range's end, is picked, and focus returns to the field.
 */
export function DatePicker(props: DatePickerProps) {
  const { label, placeholder = "Pick a date", isDateDisabled, className } = props;
  const [isOpen, setIsOpen] = useState(false);
  const labelId = useId();
  const triggerId = useId();
  const popupRef = useRef<HTMLDivElement>(null);
  const shown = describeValue(props);
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <span id={labelId} className="text-body font-medium">
        {label}
      </span>
      <BasePopover.Root open={isOpen} onOpenChange={setIsOpen}>
        <BasePopover.Trigger
          id={triggerId}
          aria-labelledby={`${labelId} ${triggerId}`}
          className={FIELD_TRIGGER}
        >
          <span
            className={cn("truncate tabular-nums", shown === null && "text-tertiary-foreground")}
          >
            {shown ?? placeholder}
          </span>
          <Icon icon={CalendarIcon} className="text-tertiary-foreground" />
        </BasePopover.Trigger>
        <BasePopover.Portal>
          <BasePopover.Positioner sideOffset={POPUP_OFFSET.panel} align="start" className="z-50">
            <BasePopover.Popup
              ref={popupRef}
              // Focus lands on the picked day (or today), ready for the arrow keys.
              initialFocus={() =>
                popupRef.current?.querySelector<HTMLElement>(
                  '[role="grid"] button[tabindex="0"]',
                ) ?? true
              }
              className="rounded-xl bg-surface p-3 shadow-popover outline-none transition-popup"
            >
              {props.mode === "range" ? (
                <Calendar
                  mode="range"
                  months={2}
                  label={label}
                  value={props.value}
                  isDateDisabled={isDateDisabled}
                  onValueChange={(range) => {
                    props.onValueChange(range);
                    if (range.end !== null) {
                      setIsOpen(false);
                    }
                  }}
                />
              ) : (
                <Calendar
                  label={label}
                  value={props.value}
                  isDateDisabled={isDateDisabled}
                  onValueChange={(date) => {
                    props.onValueChange(date);
                    setIsOpen(false);
                  }}
                />
              )}
            </BasePopover.Popup>
          </BasePopover.Positioner>
        </BasePopover.Portal>
      </BasePopover.Root>
    </div>
  );
}
