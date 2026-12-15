import { createFileRoute } from "@tanstack/react-router";

import { DocsHomePage } from "~/features/site";

export const Route = createFileRoute("/")({
  staticData: { title: "Introduction" },
  component: DocsHomePage,
});
