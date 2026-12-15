import { createFileRoute } from "@tanstack/react-router";

import { GalleryPage, gallerySearchSchema } from "@/web/features/gallery";

export const Route = createFileRoute("/docs/components")({
  staticData: { title: "Components" },
  validateSearch: gallerySearchSchema,
  component: GalleryPage,
});
