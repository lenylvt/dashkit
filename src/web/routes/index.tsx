import { createFileRoute } from "@tanstack/react-router";

import { HomePage } from "@/web/features/home";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Home" }] }),
  component: HomePage,
});
