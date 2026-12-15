import { useSuspenseQuery } from "@tanstack/react-query";
import { useNavigate, useParams, useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { formatFullDate } from "@/web/design-system/foundations/format-date";
import { EditIcon, TrashIcon } from "@/web/design-system/foundations/icons";
import { Properties } from "@/web/design-system/molecules/properties";
import { Badge } from "@/web/design-system/primitives/badge";
import { Button } from "@/web/design-system/primitives/button";
import { Card } from "@/web/design-system/primitives/card";
import { DashboardPage } from "@/web/dashkit/navigation/dashboard-page";

import { formatBudget, formatChangedAt, formatDueDate } from "./format-project";
import { ProjectFormDialog } from "./project-form-dialog";
import { projectQuery } from "./project-queries";
import { projectStatusLabel } from "./project-statuses";
import { useDeleteProject } from "./use-delete-project";

/** One project: its fields, and the actions that change or delete it. */
export function ProjectPage() {
  const { projectId } = useParams({ from: "/_app/projects/$projectId" });
  const { data: project } = useSuspenseQuery(projectQuery(projectId));
  const router = useRouter();
  const navigate = useNavigate();
  const deleteProject = useDeleteProject();
  const [isEditOpen, setIsEditOpen] = useState(false);

  return (
    <DashboardPage
      width="narrow"
      actions={
        <>
          <Button
            variant="secondary"
            icon={TrashIcon}
            onClick={() =>
              // Leave the page first: it would otherwise ask for a project that no longer exists.
              void navigate({ to: "/projects" }).then(() => deleteProject.mutate(project))
            }
          >
            Delete project
          </Button>
          <Button variant="primary" icon={EditIcon} onClick={() => setIsEditOpen(true)}>
            Edit project
          </Button>
        </>
      }
    >
      <Card.Root>
        <Card.Panel>
          <Properties.Root>
            <Properties.Item
              label="Status"
              value={
                <Badge variant={project.status === "active" ? "accent" : "neutral"}>
                  {projectStatusLabel(project.status)}
                </Badge>
              }
            />
            <Properties.Item
              label="Budget"
              value={
                project.budget === null ? null : (
                  <span className="tabular-nums">{formatBudget(project.budget)}</span>
                )
              }
            />
            <Properties.Item
              label="Due date"
              value={project.dueDate === null ? null : formatDueDate(project.dueDate)}
            />
            <Properties.Item
              label="Description"
              value={
                project.description === "" ? null : (
                  <span className="whitespace-pre-line">{project.description}</span>
                )
              }
            />
            <Properties.Item
              label="Updated"
              value={
                <time
                  dateTime={project.updatedAt}
                  title={formatFullDate(new Date(project.updatedAt))}
                >
                  {formatChangedAt(project.updatedAt)}
                </time>
              }
            />
          </Properties.Root>
        </Card.Panel>
      </Card.Root>
      <ProjectFormDialog
        project={project}
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        // The title and breadcrumb come from the route's loader: run it again on the new name.
        onSaved={() => void router.invalidate()}
      />
    </DashboardPage>
  );
}
