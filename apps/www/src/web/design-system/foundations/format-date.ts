/** Dates in the reader's locale and words: "3 hours ago", "yesterday", "Dec 1, 2026". */
const relativeFormat = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
const fullFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "long", timeStyle: "short" });
const dayFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

const UNITS = [
  { unit: "year", seconds: 31_536_000 },
  { unit: "month", seconds: 2_592_000 },
  { unit: "week", seconds: 604_800 },
  { unit: "day", seconds: 86_400 },
  { unit: "hour", seconds: 3600 },
  { unit: "minute", seconds: 60 },
] as const;

/** How long ago or how soon, in the largest unit that fits ("3 hours ago", "in 2 days"). */
export function formatRelativeTime(date: Date, now = new Date()) {
  const seconds = (date.getTime() - now.getTime()) / 1000;
  const match = UNITS.find(({ seconds: size }) => Math.abs(seconds) >= size);
  return match
    ? relativeFormat.format(Math.round(seconds / match.seconds), match.unit)
    : relativeFormat.format(0, "second");
}

/** The exact date and time, for a tooltip or a title behind a relative time. */
export function formatFullDate(date: Date) {
  return fullFormat.format(date);
}

/** A day without its time ("Dec 1, 2026"). */
export function formatDay(date: Date) {
  return dayFormat.format(date);
}

/** Two days as one span, sharing what they have in common ("Dec 3 – 10, 2026"). */
export function formatDayRange(start: Date, end: Date) {
  return dayFormat.formatRange(start, end);
}
