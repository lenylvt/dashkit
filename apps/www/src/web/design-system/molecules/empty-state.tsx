import type { ReactNode } from "react";

import { Icon } from "../primitives/icon";
import type { IconGlyph } from "../primitives/icon";

type EmptyStateProps = {
  icon: IconGlyph;
  /** What belongs here, such as "No invoices yet". */
  title: string;
  /** What to do next, in one sentence. */
  description: string;
  /** The one action that fills the view: a Button. */
  action?: ReactNode;
};

/** The empty state of a data view: says what belongs here and offers the action that adds it. */
export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-12 text-center">
      <span className="flex size-10 items-center justify-center rounded-lg bg-fill text-secondary-foreground">
        <Icon icon={icon} />
      </span>
      <div className="flex max-w-xs flex-col gap-1">
        <h2 className="text-subtitle font-semibold break-words text-balance">{title}</h2>
        <p className="text-body break-words text-secondary-foreground text-pretty">{description}</p>
      </div>
      {action}
    </div>
  );
}
