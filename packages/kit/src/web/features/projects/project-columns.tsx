import type { DataTableColumn } from "@/web/design-system/molecules/data-table";
import { Badge } from "@/web/design-system/primitives/badge";
import { Link } from "@/web/design-system/primitives/link";

import { formatBudget, formatChangedAt, formatDueDate } from "./format-project";
import type { Project } from "./project-queries";
import { projectStatusLabel } from "./project-statuses";
import { isPendingProject } from "./use-create-project";

/** The projects table; each column id is the API's sort key. */
export const PROJECT_COLUMNS: ReadonlyArray<DataTableColumn<Project>> = [
  {
    id: "name",
    header: "Name",
    cell: (project) =>
      // A row created at the click has no page until the server gives it an id.
      isPendingProject(project) ? (
        <span className="font-medium">{project.name}</span>
      ) : (
        <Link variant="quiet" to="/projects/$projectId" params={{ projectId: project.id }}>
          {project.name}
        </Link>
      ),
    sortValue: (project) => project.name,
  },
  {
    id: "status",
    header: "Status",
    width: "small",
    cell: (project) => (
      <Badge variant={project.status === "active" ? "accent" : "neutral"}>
        {projectStatusLabel(project.status)}
      </Badge>
    ),
    sortValue: (project) => project.status,
  },
  {
    id: "budget",
    header: "Budget",
    align: "end",
    width: "small",
    priority: "wide",
    cell: (project) => (
      <span className="tabular-nums">
        {project.budget === null ? "—" : formatBudget(project.budget)}
      </span>
    ),
    sortValue: (project) => project.budget ?? -1,
  },
  {
    id: "dueDate",
    header: "Due",
    align: "end",
    width: "small",
    priority: "wide",
    cell: (project) => (
      <span className="tabular-nums">
        {project.dueDate === null ? "—" : formatDueDate(project.dueDate)}
      </span>
    ),
    sortValue: (project) => project.dueDate ?? "",
  },
  {
    id: "updatedAt",
    header: "Updated",
    align: "end",
    width: "small",
    priority: "wide",
    cell: (project) => <span className="tabular-nums">{formatChangedAt(project.updatedAt)}</span>,
    sortValue: (project) => project.updatedAt,
  },
];
