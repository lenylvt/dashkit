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

import { «RESOURCE»_COLUMNS } from "./«resource»-columns";
import { «Resource»FormDialog } from "./«resource»-form-dialog";
import { «resources»Query } from "./«resource»-queries";
import type { «Resource» } from "./«resource»-queries";
import { «Resource»RowActions } from "./«resource»-row-actions";
import { «RESOURCE»_STATUS_OPTIONS, «resource»StatusLabel } from "./«resource»-statuses";
import { is«Resource»SortKey } from "./«resources»-search";
import type { «Resources»Search } from "./«resources»-search";
import { isPending«Resource» } from "./use-create-«resource»";
import { useDelete«Resource» } from "./use-delete-«resource»";

/** Every «resource» of the workspace: searched, filtered, sorted and paged, all from the URL. */
export function «Resources»Page() {
  const search = useSearch({ from: "/_app/«resources»/" });
  const navigate = useNavigate({ from: "/«resources»/" });
  const { new: isCreating = false, ...listQuery } = search;
  // The previous page stays on screen while the next one loads, so the table never blanks.
  const «resources» = useQuery({ ...«resources»Query(listQuery), placeholderData: keepPreviousData });
  const delete«Resource» = useDelete«Resource»();
  const [edited«Resource», setEdited«Resource»] = useState<«Resource» | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const updateSearch = (next: Partial<«Resources»Search>) =>
    void navigate({
      search: (previous) => ({ ...previous, ...next }),
      replace: true,
      resetScroll: false,
    });
  // A new filter starts again from the first page.
  const filter = (next: Partial<«Resources»Search>) => updateSearch({ page: 1, ...next });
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
      label: `Status: ${«resource»StatusLabel(listQuery.status)}`,
      onRemove: () => filter({ status: undefined }),
    });
  }
  const clearFilters = () => filter({ query: "", status: undefined });

  const total = «resources».data?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / listQuery.pageSize));
  const status: DataTableStatus = «resources».isPending
    ? "loading"
    : «resources».data === undefined
      ? "error"
      : "ready";

  return (
    <DashboardPage
      description="Everything the workspace is working on."
      actions={
        <Button variant="primary" icon={PlusIcon} onClick={() => updateSearch({ new: true })}>
          New «resource»
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <FilterBar
          search={{ label: "Search «resources»", value: searchText, onValueChange: setSearchText }}
          filters={
            <Select
              label="Status"
              labelVisibility="hidden"
              placeholder="Any status"
              options={«RESOURCE»_STATUS_OPTIONS}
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
              label="«Resources»"
              itemName={{ one: "«resource»", other: "«resources»" }}
              columns={«RESOURCE»_COLUMNS}
              rows={«resources».data?.items ?? []}
              totalCount={total}
              getRowId={(«resource») => «resource».id}
              getRowLabel={(«resource») => «resource».name}
              status={status}
              sort={{ columnId: listQuery.sort, direction: listQuery.direction }}
              onSortChange={({ columnId, direction }) => {
                if (is«Resource»SortKey(columnId)) {
                  updateSearch({ sort: columnId, direction });
                }
              }}
              rowActions={(«resource») =>
                isPending«Resource»(«resource») ? null : (
                  <«Resource»RowActions
                    «resource»={«resource»}
                    onEdit={() => {
                      setEdited«Resource»(«resource»);
                      setIsEditOpen(true);
                    }}
                    onDelete={() => delete«Resource».mutate(«resource»)}
                  />
                )
              }
              empty={
                activeFilters.length > 0 ? (
                  <EmptyState
                    icon={FolderIcon}
                    title="No «resources» match"
                    description="Try other words, or clear the filters to see every «resource»."
                    action={
                      <Button variant="secondary" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    }
                  />
                ) : (
                  <EmptyState
                    icon={FolderIcon}
                    title="No «resources» yet"
                    description="Create the first one to track its status, budget and due date."
                    action={
                      <Button
                        variant="primary"
                        icon={PlusIcon}
                        onClick={() => updateSearch({ new: true })}
                      >
                        New «resource»
                      </Button>
                    }
                  />
                )
              }
              error={
                <EmptyState
                  icon={AlertIcon}
                  title="Couldn’t load the «resources»"
                  description="Check your connection, then try again."
                  action={
                    <Button variant="secondary" onClick={() => void «resources».refetch()}>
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
            label="Pages of «resources»"
            page={Math.min(listQuery.page, pageCount)}
            pageCount={pageCount}
            onPageChange={(page) => updateSearch({ page })}
          />
        )}
      </div>
      <«Resource»FormDialog
        open={isCreating}
        onOpenChange={(open) => updateSearch({ new: open ? true : undefined })}
      />
      <«Resource»FormDialog
        «resource»={edited«Resource» ?? undefined}
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
      />
    </DashboardPage>
  );
}
