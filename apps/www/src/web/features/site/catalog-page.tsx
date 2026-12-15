import { useNavigate, useSearch } from "@tanstack/react-router";

import { SearchIcon } from "@/web/design-system/foundations/icons";
import { EmptyState } from "@/web/design-system/molecules/empty-state";
import { FilterBar } from "@/web/design-system/molecules/filter-bar";
import type { ActiveFilter } from "@/web/design-system/molecules/filter-bar";
import { List } from "@/web/design-system/molecules/list";
import { Badge } from "@/web/design-system/primitives/badge";
import { Button } from "@/web/design-system/primitives/button";
import { Card } from "@/web/design-system/primitives/card";
import { CopyButton } from "@/web/design-system/primitives/copy-button";
import { Select } from "@/web/design-system/primitives/select";
import { useSearchText } from "@/web/dashkit/resources/use-search-text";

import type { CatalogSearch } from "./catalog-search";
import { DocsPage } from "./docs-page";
import { SITE_CATALOG, addCommand } from "./site-catalog";
import type { CatalogKind } from "./site-catalog";

const KIND_OPTIONS = [
  { value: "component", label: "Components" },
  { value: "hook", label: "Hooks" },
  { value: "system", label: "Systems" },
  { value: "addon", label: "Add-ons" },
  { value: "generator", label: "Generators" },
] as const;

const KIND_LABELS: Record<CatalogKind, string> = {
  component: "Component",
  hook: "Hook",
  foundation: "Foundation",
  system: "System",
  addon: "Add-on",
  generator: "Generator",
};

const matches = (text: string, query: string) => text.toLowerCase().includes(query.toLowerCase());

/** Everything a project can add, searchable and filtered by kind from the URL. */
export function CatalogPage() {
  const search = useSearch({ from: "/docs/catalog" });
  const navigate = useNavigate({ from: "/docs/catalog" });
  const filter = (next: Partial<CatalogSearch>) =>
    void navigate({ search: (previous) => ({ ...previous, ...next }), replace: true });
  const [searchText, setSearchText] = useSearchText(search.query ?? "", (query) =>
    filter({ query: query === "" ? undefined : query }),
  );
  const clearFilters = () => void navigate({ search: {}, replace: true });

  const query = search.query ?? "";
  const items = SITE_CATALOG.filter(
    (item) =>
      (search.kind === undefined || item.kind === search.kind) &&
      (query === "" ||
        matches(item.name, query) ||
        matches(item.title, query) ||
        matches(item.description, query)),
  );

  const activeFilters: Array<ActiveFilter> = [];
  if (query !== "") {
    activeFilters.push({
      id: "query",
      label: `Search: ${query}`,
      onRemove: () => filter({ query: undefined }),
    });
  }
  if (search.kind !== undefined) {
    activeFilters.push({
      id: "kind",
      label: `Kind: ${KIND_LABELS[search.kind]}`,
      onRemove: () => filter({ kind: undefined }),
    });
  }

  return (
    <DocsPage
      title="Catalog"
      description="Every component, hook, system, add-on and generator, with the command that adds it and what it needs."
    >
      <div className="flex flex-col gap-3">
        <FilterBar
          search={{ label: "Search the catalog", value: searchText, onValueChange: setSearchText }}
          filters={
            <Select
              label="Kind"
              labelVisibility="hidden"
              placeholder="Any kind"
              options={KIND_OPTIONS}
              value={search.kind ?? null}
              onValueChange={(kind) => filter({ kind })}
              className="w-40"
            />
          }
          activeFilters={activeFilters}
          onClearAll={clearFilters}
        />
        <Card.Root>
          <Card.Panel padding="none">
            {items.length === 0 ? (
              <EmptyState
                icon={SearchIcon}
                title="Nothing matches"
                description="Try another word, or show every kind."
                action={<Button onClick={clearFilters}>Clear filters</Button>}
              />
            ) : (
              <List.Root label="Catalog">
                {items.map((item) => (
                  <List.Row
                    key={item.name}
                    title={item.title}
                    description={item.description}
                    descriptionOverflow="wrap"
                    meta={<Badge>{KIND_LABELS[item.kind]}</Badge>}
                    action={
                      <CopyButton
                        value={addCommand(item)}
                        label={`Copy the command that adds ${item.title}`}
                      />
                    }
                  />
                ))}
              </List.Root>
            )}
          </Card.Panel>
        </Card.Root>
      </div>
    </DocsPage>
  );
}
