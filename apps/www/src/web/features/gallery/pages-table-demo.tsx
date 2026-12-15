import { useNavigate, useSearch } from "@tanstack/react-router";
import { formatNumber } from "@/web/design-system/foundations/format-number";
import { useState } from "react";

import {
  AlertIcon,
  ArchiveIcon,
  CopyIcon,
  DocumentIcon,
  EditIcon,
  MoreIcon,
} from "@/web/design-system/foundations/icons";
import { DataTable } from "@/web/design-system/molecules/data-table";
import type { DataTableColumn, DataTableStatus } from "@/web/design-system/molecules/data-table";
import { EmptyState } from "@/web/design-system/molecules/empty-state";
import { FilterBar } from "@/web/design-system/molecules/filter-bar";
import type { ActiveFilter } from "@/web/design-system/molecules/filter-bar";
import { Avatar } from "@/web/design-system/primitives/avatar";
import { Badge } from "@/web/design-system/primitives/badge";
import { Button } from "@/web/design-system/primitives/button";
import { IconButton } from "@/web/design-system/primitives/icon-button";
import { Menu } from "@/web/design-system/primitives/menu";
import { Pagination } from "@/web/design-system/primitives/pagination";
import { SegmentedControl } from "@/web/design-system/primitives/segmented-control";
import { Select } from "@/web/design-system/primitives/select";
import { useToast } from "@/web/design-system/primitives/toast";

import { examplePages } from "./example-pages";
import type { ExamplePage } from "./example-pages";
import type { GallerySearch } from "./gallery-search";

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

const COLUMNS: ReadonlyArray<DataTableColumn<ExamplePage>> = [
  {
    id: "name",
    header: "Name",
    cell: (page) => <span className="font-medium">{page.name}</span>,
    sortValue: (page) => page.name,
  },
  {
    id: "status",
    header: "Status",
    width: "small",
    cell: (page) => (
      <Badge variant={page.status === "published" ? "accent" : "neutral"}>{page.status}</Badge>
    ),
    sortValue: (page) => page.status,
  },
  {
    id: "owner",
    header: "Owner",
    priority: "wide",
    width: "medium",
    cell: (page) => (
      <span className="flex min-w-0 items-center gap-2">
        <Avatar name={page.owner} />
        <span className="truncate">{page.owner}</span>
      </span>
    ),
    sortValue: (page) => page.owner,
  },
  {
    id: "updated",
    header: "Updated",
    align: "end",
    width: "small",
    cell: (page) => <span className="tabular-nums">{dateFormat.format(page.updatedAt)}</span>,
    sortValue: (page) => page.updatedAt.getTime(),
  },
];

const STATUSES = [
  { value: "ready", label: "Rows" },
  { value: "loading", label: "Loading" },
  { value: "empty", label: "Empty" },
  { value: "error", label: "Error" },
] as const;

const STATUS_FILTERS = [
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
  { value: "archived", label: "Archived" },
] as const;

// Few rows page by five, so the pagination has something to do; many rows scroll instead.
const PAGE_SIZE = 5;

const SIZES = [
  { value: "few", label: "12 rows" },
  { value: "many", label: "500 rows" },
] as const;

/** The pages table in every state; the sort lives in the URL, so reload keeps it. */
export function PagesTableDemo() {
  const search = useSearch({ from: "/docs/components" });
  const navigate = useNavigate({ from: "/docs/components" });
  const toast = useToast();
  const [state, setState] = useState<(typeof STATUSES)[number]["value"]>("ready");
  const [size, setSize] = useState<(typeof SIZES)[number]["value"]>("few");
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set());

  const query = search.query ?? "";
  const allPages = state === "empty" ? [] : examplePages(size === "few" ? 12 : 500);
  const matching = allPages.filter(
    (page) =>
      page.name.toLowerCase().includes(query.trim().toLowerCase()) &&
      (search.status === undefined || page.status === search.status),
  );
  const pageCount = Math.max(1, Math.ceil(matching.length / PAGE_SIZE));
  const currentPage = Math.min(search.page ?? 1, pageCount);
  const pages =
    size === "few"
      ? matching.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
      : matching;

  // Every filter goes back to page 1; the URL keeps them, so reload and share do too.
  const setSearch = (next: Partial<GallerySearch>) =>
    void navigate({
      search: (previous) => ({ ...previous, page: undefined, ...next }),
      replace: true,
      resetScroll: false,
    });

  const statusLabel = STATUS_FILTERS.find((option) => option.value === search.status)?.label;
  const activeFilters: Array<ActiveFilter> = [
    ...(query === ""
      ? []
      : [
          { id: "query", label: `Name: ${query}`, onRemove: () => setSearch({ query: undefined }) },
        ]),
    ...(statusLabel === undefined
      ? []
      : [
          {
            id: "status",
            label: `Status: ${statusLabel}`,
            onRemove: () => setSearch({ status: undefined }),
          },
        ]),
  ];
  const status: DataTableStatus =
    state === "loading" ? "loading" : state === "error" ? "error" : "ready";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-3 px-3">
        <SegmentedControl
          label="Table state"
          options={STATUSES}
          value={state}
          onValueChange={setState}
        />
        <SegmentedControl label="Table size" options={SIZES} value={size} onValueChange={setSize} />
      </div>
      <div className="px-3">
        <FilterBar
          search={{
            label: "Search pages",
            value: query,
            onValueChange: (value) => setSearch({ query: value === "" ? undefined : value }),
          }}
          filters={
            <Select
              label="Status"
              labelVisibility="hidden"
              placeholder="Any status"
              options={STATUS_FILTERS}
              value={search.status ?? null}
              onValueChange={(value) => setSearch({ status: value })}
              className="w-40"
            />
          }
          activeFilters={activeFilters}
          onClearAll={() => setSearch({ query: undefined, status: undefined })}
        />
      </div>
      <DataTable
        label="Pages"
        itemName={{ one: "page", other: "pages" }}
        columns={COLUMNS}
        rows={pages}
        totalCount={matching.length}
        getRowId={(page) => page.id}
        getRowLabel={(page) => page.name}
        status={status}
        sort={
          search.sort && search.direction
            ? { columnId: search.sort, direction: search.direction }
            : undefined
        }
        onSortChange={(sort) => {
          const column = COLUMNS.find((candidate) => candidate.id === sort.columnId);
          if (!column) {
            return;
          }
          void navigate({
            search: (previous) => ({
              ...previous,
              sort: gallerySortOf(column.id),
              direction: sort.direction,
            }),
            replace: true,
            resetScroll: false,
          });
        }}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        bulkActions={(ids) => (
          <Button
            icon={ArchiveIcon}
            onClick={() => {
              setSelectedIds(new Set());
              toast.show({
                title: `${formatNumber(ids.length)} archived`,
                action: { label: "Undo", onClick: () => setSelectedIds(new Set(ids)) },
              });
            }}
          >
            Archive
          </Button>
        )}
        rowActions={(page) => (
          <Menu.Root>
            <Menu.Trigger>
              <IconButton icon={MoreIcon} label={`Actions for ${page.name}`} />
            </Menu.Trigger>
            <Menu.Popup align="end">
              <Menu.Item icon={EditIcon}>Rename</Menu.Item>
              <Menu.Item icon={CopyIcon}>Duplicate</Menu.Item>
              <Menu.Separator />
              <Menu.Item variant="danger">Delete page</Menu.Item>
            </Menu.Popup>
          </Menu.Root>
        )}
        empty={
          <EmptyState
            icon={DocumentIcon}
            title="No pages yet"
            description="Pages you create or are invited to show up here."
            action={<Button variant="primary">Create page</Button>}
          />
        }
        error={
          <EmptyState
            icon={AlertIcon}
            title="Couldn’t load the pages"
            description="The connection dropped. Nothing was lost."
            action={<Button onClick={() => setState("ready")}>Try again</Button>}
          />
        }
      />
      {size === "few" && matching.length > PAGE_SIZE && (
        <div className="px-3">
          <Pagination
            label="Pages of the table"
            page={currentPage}
            pageCount={pageCount}
            onPageChange={(page) =>
              void navigate({
                search: (previous) => ({ ...previous, page }),
                replace: true,
                resetScroll: false,
              })
            }
          />
        </div>
      )}
    </div>
  );
}

function gallerySortOf(columnId: string) {
  return columnId === "name" ||
    columnId === "status" ||
    columnId === "owner" ||
    columnId === "updated"
    ? columnId
    : undefined;
}
