import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";

import { AlertIcon, FolderIcon, PlusIcon } from "@/web/design-system/foundations/icons";
import { DataTable } from "@/web/design-system/molecules/data-table";
import type { DataTableStatus } from "@/web/design-system/molecules/data-table";
import { EmptyState } from "@/web/design-system/molecules/empty-state";
import { FilterBar } from "@/web/design-system/molecules/filter-bar";
import type { ActiveFilter } from "@/web/design-system/molecules/filter-bar";
import { Button } from "@/web/design-system/primitives/button";
import { Card } from "@/web/design-system/primitives/card";
import { Pagination } from "@/web/design-system/primitives/pagination";
import { Select } from "@/web/design-system/primitives/select";
import { DashboardPage } from "@/web/dashkit/navigation/dashboard-page";
import { useSearchText } from "@/web/dashkit/resources/use-search-text";

import { PROJECT_COLUMNS } from "./project-columns";
import { ProjectFormDialog } from "./project-form-dialog";
import { projectsQuery } from "./project-queries";
import type { Project } from "./project-queries";
import { ProjectRowActions } from "./project-row-actions";
import { PROJECT_STATUS_OPTIONS, projectStatusLabel } from "./project-statuses";
import { isProjectSortKey } from "./projects-search";
import type { ProjectsSearch } from "./projects-search";
import { isPendingProject } from "./use-create-project";
import { useDeleteProject } from "./use-delete-project";

/** Every project of the workspace: searched, filtered, sorted and paged, all from the URL. */
export function ProjectsPage() {
  const search = useSearch({ from: "/_app/projects/" });
  const navigate = useNavigate({ from: "/projects/" });
  const { new: isCreating = false, ...listQuery } = search;
  // The previous page stays on screen while the next one loads, so the table never blanks.
  const projects = useQuery({ ...projectsQuery(listQuery), placeholderData: keepPreviousData });
  const deleteProject = useDeleteProject();
  const [editedProject, setEditedProject] = useState<Project | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const updateSearch = (next: Partial<ProjectsSearch>) =>
    void navigate({
      search: (previous) => ({ ...previous, ...next }),
      replace: true,
      resetScroll: false,
    });
  // A new filter starts again from the first page.
  const filter = (next: Partial<ProjectsSearch>) => updateSearch({ page: 1, ...next });
  const [searchText, setSearchText] = useSearchText(listQuery.query, (query) => filter({ query }));

  const activeFilters: Array<ActiveFilter> = [];
  if (listQuery.query !== "") {
    activeFilters.push({
      id: "query",
      label: `Name: ${listQuery.query}`,
      onRemove: () => filter({ query: "" }),
    });
  }
  if (listQuery.status !== undefined) {
    activeFilters.push({
      id: "status",
      label: `Status: ${projectStatusLabel(listQuery.status)}`,
      onRemove: () => filter({ status: undefined }),
    });
  }
  const clearFilters = () => filter({ query: "", status: undefined });

  const total = projects.data?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / listQuery.pageSize));
  const status: DataTableStatus = projects.isPending
    ? "loading"
    : projects.data === undefined
      ? "error"
      : "ready";

  return (
    <DashboardPage
      description="Everything the workspace is working on."
      actions={
        <Button variant="primary" icon={PlusIcon} onClick={() => updateSearch({ new: true })}>
          New project
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <FilterBar
          search={{ label: "Search projects", value: searchText, onValueChange: setSearchText }}
          filters={
            <Select
              label="Status"
              labelVisibility="hidden"
              placeholder="Any status"
              options={PROJECT_STATUS_OPTIONS}
              value={listQuery.status ?? null}
              onValueChange={(value) => filter({ status: value })}
              className="w-40"
            />
          }
          activeFilters={activeFilters}
          onClearAll={clearFilters}
        />
        <Card.Root>
          <Card.Panel padding="none">
            <DataTable
              label="Projects"
              itemName={{ one: "project", other: "projects" }}
              columns={PROJECT_COLUMNS}
              rows={projects.data?.items ?? []}
              totalCount={total}
              getRowId={(project) => project.id}
              getRowLabel={(project) => project.name}
              status={status}
              sort={{ columnId: listQuery.sort, direction: listQuery.direction }}
              onSortChange={({ columnId, direction }) => {
                if (isProjectSortKey(columnId)) {
                  updateSearch({ sort: columnId, direction });
                }
              }}
              rowActions={(project) =>
                isPendingProject(project) ? null : (
                  <ProjectRowActions
                    project={project}
                    onEdit={() => {
                      setEditedProject(project);
                      setIsEditOpen(true);
                    }}
                    onDelete={() => deleteProject.mutate(project)}
                  />
                )
              }
              empty={
                activeFilters.length > 0 ? (
                  <EmptyState
                    icon={FolderIcon}
                    title="No projects match"
                    description="Try other words, or clear the filters to see every project."
                    action={
                      <Button variant="secondary" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    }
                  />
                ) : (
                  <EmptyState
                    icon={FolderIcon}
                    title="No projects yet"
                    description="Create the first one to track its status, budget and due date."
                    action={
                      <Button
                        variant="primary"
                        icon={PlusIcon}
                        onClick={() => updateSearch({ new: true })}
                      >
                        New project
                      </Button>
                    }
                  />
                )
              }
              error={
                <EmptyState
                  icon={AlertIcon}
                  title="Couldn’t load the projects"
                  description="Check your connection, then try again."
                  action={
                    <Button variant="secondary" onClick={() => void projects.refetch()}>
                      Try again
                    </Button>
                  }
                />
              }
            />
          </Card.Panel>
        </Card.Root>
        {pageCount > 1 && (
          <Pagination
            label="Pages of projects"
            page={Math.min(listQuery.page, pageCount)}
            pageCount={pageCount}
            onPageChange={(page) => updateSearch({ page })}
          />
        )}
      </div>
      <ProjectFormDialog
        open={isCreating}
        onOpenChange={(open) => updateSearch({ new: open ? true : undefined })}
      />
      <ProjectFormDialog
        project={editedProject ?? undefined}
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
      />
    </DashboardPage>
  );
}
