import { createFileRoute } from "@tanstack/react-router";

import { AddonsPage } from "@/web/features/site";

export const Route = createFileRoute("/docs/addons")({
  staticData: { title: "Add-ons" },
  component: AddonsPage,
});
