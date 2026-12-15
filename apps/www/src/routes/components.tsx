import { createFileRoute } from "@tanstack/react-router";

import { GalleryPage, gallerySearchSchema } from "~/features/gallery";

export const Route = createFileRoute("/components")({
  staticData: { title: "Components" },
  validateSearch: gallerySearchSchema,
  component: GalleryPage,
});
