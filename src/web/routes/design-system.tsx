import { createFileRoute, notFound } from "@tanstack/react-router";

import { GalleryPage, gallerySearchSchema } from "@/web/features/gallery";

// Every primitive in every state, to look at while building. Development only.
export const Route = createFileRoute("/design-system")({
  beforeLoad: () => {
    if (!import.meta.env.DEV) {
      throw notFound();
    }
  },
  validateSearch: gallerySearchSchema,
  head: () => ({ meta: [{ title: "Design system" }] }),
  component: GalleryPage,
});
