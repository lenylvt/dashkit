import { createFileRoute } from "@tanstack/react-router";

import { DocsHomePage } from "@/web/features/site";

export const Route = createFileRoute("/docs/")({
  staticData: { title: "Introduction" },
  component: DocsHomePage,
});
