import type { ReactNode } from "react";

import { SearchIcon } from "../foundations/icons";
import { Button } from "../primitives/button";
import { Chip } from "../primitives/chip";
import { Input } from "../primitives/input";

/** One filter in effect, shown as a chip that removes it. */
export type ActiveFilter = {
  id: string;
  /** What it filters, read as a whole ("Status: Draft"). */
  label: string;
  onRemove: () => void;
};

type FilterBarProps = {
  /** The search field: its text, and what it searches ("Search pages"). */
  search: { value: string; onValueChange: (value: string) => void; label: string };
  /** The filter controls, each with labelVisibility="hidden": Select, Combobox, ToggleGroup. */
  filters?: ReactNode;
  /** The filters in effect, one chip each; keep them in the URL's search params. */
  activeFilters: ReadonlyArray<ActiveFilter>;
  onClearAll: () => void;
};

/**
 * Narrows a DataTable or List: a search with a clear button, then the filter controls, then a chip
 * per filter in effect, removable one by one or all at once. The view's URL holds every value, so
 * reload and share keep them.
 */
export function FilterBar({ search, filters, activeFilters, onClearAll }: FilterBarProps) {
  return (
    <div role="search" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          type="search"
          icon={SearchIcon}
          aria-label={search.label}
          placeholder={search.label}
          value={search.value}
          onValueChange={search.onValueChange}
          onClear={() => search.onValueChange("")}
          className="min-w-48 flex-1"
        />
        {filters}
      </div>
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <ul aria-label="Filters in effect" className="contents">
            {activeFilters.map((filter) => (
              <li key={filter.id} className="contents">
                <Chip onRemove={filter.onRemove}>{filter.label}</Chip>
              </li>
            ))}
          </ul>
          <Button variant="ghost" size="small" onClick={onClearAll}>
            Clear filters
          </Button>
        </div>
      )}
    </div>
  );
}
