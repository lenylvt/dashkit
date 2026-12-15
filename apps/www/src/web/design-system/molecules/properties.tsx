import type { ReactNode } from "react";

/** A record's fields, one per row, divided by hairlines; put it in a Card.Panel. */
function Root({ children }: { children: ReactNode }) {
  return <dl className="flex flex-col divide-y divide-divider">{children}</dl>;
}

type ItemProps = {
  /** The field's name, as the form calls it. */
  label: string;
  /** The value, formatted for the reader (a date, a sum, a Badge); null shows "Not set". */
  value: ReactNode | null;
};

/** One field: its name at the start, its value after; stacked on phones. */
function Item({ label, value }: ItemProps) {
  return (
    <div className="grid grid-cols-1 gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-3 sm:gap-6">
      <dt className="text-body text-secondary-foreground">{label}</dt>
      <dd className="min-w-0 text-body break-words sm:col-span-2">
        {value ?? <span className="text-tertiary-foreground">Not set</span>}
      </dd>
    </div>
  );
}

/**
 * The fields of one record on its page: Properties.Root > Properties.Item (label, value). For
 * settings that change at once, use SettingsSection; for many records, DataTable.
 */
export const Properties = { Root, Item };
