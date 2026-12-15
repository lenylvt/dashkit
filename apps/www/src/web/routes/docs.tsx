import { createFileRoute } from "@tanstack/react-router";

import { DocsLayout } from "@/web/features/site";

// The public site: what DashKit is, its components, add-ons and catalog. Never ships to a project.
export const Route = createFileRoute("/docs")({
  staticData: { title: "Docs" },
  component: DocsLayout,
});
