import type { ReactNode } from "react";

import { formatFullDate, formatRelativeTime } from "../foundations/format-date";
import { Icon } from "../primitives/icon";
import type { IconGlyph } from "../primitives/icon";

type RootProps = {
  /** Names the history ("Activity"). */
  label: string;
  children: ReactNode;
};

/** The events, newest first, joined by a line. */
function Root({ label, children }: RootProps) {
  return (
    <ol aria-label={label} className="flex flex-col">
      {children}
    </ol>
  );
}

type ItemProps = {
  /** What kind of event (an edit, a comment); an Avatar works too, through leading. */
  icon?: IconGlyph;
  /** Replaces the icon, such as the Avatar of who did it. */
  leading?: ReactNode;
  /** What happened, a sentence ("Ada published Pricing"); names inside can be bold. */
  title: ReactNode;
  /** When: shown relative ("2 hours ago"), exact on hover and for machines. */
  time: Date;
  /** More, under the title: a comment, a diff summary. */
  children?: ReactNode;
};

/** One event: its marker on the line, what happened, when. */
function Item({ icon, leading, title, time, children }: ItemProps) {
  return (
    <li className="group/event relative flex gap-3 pb-6 last:pb-0">
      {/* The line to the next event; the last one has none. */}
      <span
        aria-hidden
        className="absolute start-3.5 top-8 bottom-1 w-px bg-divider group-last/event:hidden"
      />
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-fill text-secondary-foreground">
        {leading ?? (icon && <Icon icon={icon} size="small" />)}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1 pt-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <p className="text-body break-words text-pretty">{title}</p>
          <time
            dateTime={time.toISOString()}
            title={formatFullDate(time)}
            className="text-caption whitespace-nowrap text-tertiary-foreground"
          >
            {formatRelativeTime(time)}
          </time>
        </div>
        {children}
      </div>
    </li>
  );
}

/**
 * A history of events (activity feed): Timeline.Root > Timeline.Item with a marker, what happened
 * and when, relative in words and exact on hover. For records to act on, use List.
 */
export const Timeline = { Root, Item };
