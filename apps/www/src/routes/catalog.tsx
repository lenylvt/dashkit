import { createFileRoute } from "@tanstack/react-router";

import { CatalogPage, catalogSearchSchema } from "~/features/site";

export const Route = createFileRoute("/catalog")({
  staticData: { title: "Catalog" },
  validateSearch: catalogSearchSchema,
  component: CatalogPage,
});
