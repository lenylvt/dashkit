import type { DataTableColumn } from "@/web/design-system/molecules/data-table";
import { Badge } from "@/web/design-system/primitives/badge";
import { Link } from "@/web/design-system/primitives/link";

import { formatBudget, formatChangedAt, formatDueDate } from "./format-«resource»";
import type { «Resource» } from "./«resource»-queries";
import { «resource»StatusLabel } from "./«resource»-statuses";
import { isPending«Resource» } from "./use-create-«resource»";

/** The «resources» table; each column id is the API's sort key. */
export const «RESOURCE»_COLUMNS: ReadonlyArray<DataTableColumn<«Resource»>> = [
  {
    id: "name",
    header: "Name",
    cell: («resource») =>
      // A row created at the click has no page until the server gives it an id.
      isPending«Resource»(«resource») ? (
        <span className="font-medium">{«resource».name}</span>
      ) : (
        <Link variant="quiet" to="/«resources»/$«resource»Id" params={{ «resource»Id: «resource».id }}>
          {«resource».name}
        </Link>
      ),
    sortValue: («resource») => «resource».name,
  },
  {
    id: "status",
    header: "Status",
    width: "small",
    cell: («resource») => (
      <Badge variant={«resource».status === "active" ? "accent" : "neutral"}>
        {«resource»StatusLabel(«resource».status)}
      </Badge>
    ),
    sortValue: («resource») => «resource».status,
  },
  {
    id: "budget",
    header: "Budget",
    align: "end",
    width: "small",
    priority: "wide",
    cell: («resource») => (
      <span className="tabular-nums">
        {«resource».budget === null ? "—" : formatBudget(«resource».budget)}
      </span>
    ),
    sortValue: («resource») => «resource».budget ?? -1,
  },
  {
    id: "dueDate",
    header: "Due",
    align: "end",
    width: "small",
    priority: "wide",
    cell: («resource») => (
      <span className="tabular-nums">
        {«resource».dueDate === null ? "—" : formatDueDate(«resource».dueDate)}
      </span>
    ),
    sortValue: («resource») => «resource».dueDate ?? "",
  },
  {
    id: "updatedAt",
    header: "Updated",
    align: "end",
    width: "small",
    priority: "wide",
    cell: («resource») => <span className="tabular-nums">{formatChangedAt(«resource».updatedAt)}</span>,
    sortValue: («resource») => «resource».updatedAt,
  },
];
