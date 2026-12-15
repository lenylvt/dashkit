/** Date math for Calendar: whole days in local time, weeks starting where the reader expects. */
// Regions whose week starts on Sunday (the rest of the world starts on Monday). Intl's own
// getWeekInfo is not in every browser yet.
const SUNDAY_FIRST = new Set([
  "US",
  "CA",
  "MX",
  "BR",
  "JP",
  "KR",
  "TW",
  "HK",
  "IL",
  "PH",
  "IN",
  "ZA",
  "SA",
]);

/** The reader's first day of the week: 0 for Sunday, 1 for Monday. */
export function firstDayOfWeek() {
  const region = new Intl.Locale(navigator.language).maximize().region;
  return region !== undefined && SUNDAY_FIRST.has(region) ? 0 : 1;
}

export const WEEK_START = firstDayOfWeek();

/** A span of days, from start to end, both included; end is null while the second day is picked. */
export type DateRange = { start: Date | null; end: Date | null };

export function addDays(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function addMonths(date: Date, months: number) {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  // Jan 31 + 1 month lands on the last day of February, not in March.
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(date.getDate(), lastDay));
}

export function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function monthIndex(date: Date) {
  return date.getFullYear() * 12 + date.getMonth();
}

export function isSameDay(a: Date | null, b: Date) {
  return (
    a !== null &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Six weeks from the week holding the 1st, so the grid never changes height between months. */
export function monthGrid(month: Date) {
  const first = startOfMonth(month);
  const start = addDays(first, -((first.getDay() - WEEK_START + 7) % 7));
  return Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => addDays(start, week * 7 + day)),
  );
}
