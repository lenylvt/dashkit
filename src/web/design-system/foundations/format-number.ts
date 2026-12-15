/** Counts and amounts in the reader's locale ("1,234" or "1 234"); one formatter for the app. */
const numberFormat = new Intl.NumberFormat();

/** A count or an amount, formatted for the reader's locale. */
export function formatNumber(value: number) {
  return numberFormat.format(value);
}
