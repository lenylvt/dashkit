// A date without a time ("2026-12-15"), as the API stores it: no time zone can shift it a day.

const pad = (part: number) => String(part).padStart(2, "0");

/** The calendar day of a plain date, at local midnight, for a date picker. */
export function plainDateToDate(value: string) {
  const [year = 0, month = 1, day = 1] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** The plain date of the day a picker returned, in local time. */
export function dateToPlainDate(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
