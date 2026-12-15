import { createLink } from "@tanstack/react-router";
import { cn } from "../foundations/cn";
import type { ComponentProps, ReactNode } from "react";

type RootProps = {
  /** Names the list for screen readers ("Recent pages"). */
  label: string;
  children: ReactNode;
};

/** Rows touch, so their hit areas close the gaps between them. */
function Root({ label, children }: RootProps) {
  return (
    <ul aria-label={label} className="flex flex-col">
      {children}
    </ul>
  );
}

type RowProps = {
  /** An Avatar or an Icon in a fill. */
  leading?: ReactNode;
  /** The row's name; a List.RowLink when the whole row opens something. */
  title: ReactNode;
  description?: string;
  /** A date, a count or a Badge, aligned at the end. */
  meta?: ReactNode;
  /**
   * truncate (default): one line, full text on hover, for rows scanned by name. wrap: every line,
   * where the description is what the reader came for (a catalog, a choice to make).
   */
  descriptionOverflow?: "truncate" | "wrap";
  /** One IconButton or a Menu trigger; it stays clickable above the row's link. */
  action?: ReactNode;
};

const DESCRIPTION_OVERFLOW = { truncate: "truncate", wrap: "text-pretty" } as const;

function Row({
  leading,
  title,
  description,
  descriptionOverflow = "truncate",
  meta,
  action,
}: RowProps) {
  return (
    <li className="relative flex min-h-14 items-center gap-3 px-3 py-2">
      {leading}
      <div className="flex min-w-0 flex-1 flex-col">
        <span
          title={typeof title === "string" ? title : undefined}
          className="truncate text-body font-medium"
        >
          {title}
        </span>
        {description !== undefined && (
          <span
            title={descriptionOverflow === "truncate" ? description : undefined}
            className={cn(
              "text-caption text-secondary-foreground",
              DESCRIPTION_OVERFLOW[descriptionOverflow],
            )}
          >
            {description}
          </span>
        )}
      </div>
      {meta !== undefined && (
        <span className="shrink-0 text-caption whitespace-nowrap text-tertiary-foreground tabular-nums">
          {meta}
        </span>
      )}
      {action !== undefined && <div className="relative z-10 shrink-0">{action}</div>}
    </li>
  );
}

/**
 * The title as a link whose area covers the whole row (a stretched ::after), so the row opens on a
 * click anywhere while the action button stays its own target.
 */
function RowLinkAnchor({ children, ...props }: ComponentProps<"a">) {
  return (
    <a
      {...props}
      className="outline-none after:absolute after:inset-0 after:rounded-md after:outline-accent-solid hover:after:bg-hover focus-visible:after:outline-2 focus-visible:after:-outline-offset-2"
    >
      {children}
    </a>
  );
}

/**
 * Rows of things with a name and a few details, simpler than a table: List.Root > List.Row with
 * leading, title (or List.RowLink), description, meta and action. For sorting, selecting or many
 * columns, use DataTable.
 */
export const List = { Root, Row, RowLink: createLink(RowLinkAnchor) };
