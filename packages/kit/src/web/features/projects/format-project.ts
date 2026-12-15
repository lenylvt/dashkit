import { formatDay, formatRelativeTime } from "@/web/design-system/foundations/format-date";
import { plainDateToDate } from "@/web/dashkit/forms/plain-date";

/** The workspace's currency: every budget is in it. */
export const BUDGET_FORMAT = {
  style: "currency",
  currency: "EUR",
} satisfies Intl.NumberFormatOptions;

const budgetFormat = new Intl.NumberFormat(undefined, BUDGET_FORMAT);

export function formatBudget(budget: number) {
  return budgetFormat.format(budget);
}

/** A due date ("2027-03-01") as the reader writes days. */
export function formatDueDate(dueDate: string) {
  return formatDay(plainDateToDate(dueDate));
}

/** When the API last saw a change, as "3 hours ago". */
export function formatChangedAt(isoDate: string) {
  return formatRelativeTime(new Date(isoDate));
}
