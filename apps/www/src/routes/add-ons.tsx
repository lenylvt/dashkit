import { createFileRoute } from "@tanstack/react-router";

import { AddonsPage } from "~/features/site";

export const Route = createFileRoute("/add-ons")({
  staticData: { title: "Add-ons" },
  component: AddonsPage,
});
