import { createFileRoute } from "@tanstack/react-router";

import { CatalogPage, catalogSearchSchema } from "@/web/features/site";

export const Route = createFileRoute("/docs/catalog")({
  staticData: { title: "Catalog" },
  validateSearch: catalogSearchSchema,
  component: CatalogPage,
});
