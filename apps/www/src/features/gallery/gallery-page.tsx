import { lazy, Suspense } from "react";
import type { ReactNode } from "react";

import { PageHeader } from "@/web/design-system/molecules/page-header";
import { PageLayout } from "@/web/design-system/molecules/page-layout";
import { AppearanceSection } from "@/web/features/settings";
import { Breadcrumb } from "@/web/design-system/primitives/breadcrumb";
import { Skeleton } from "@/web/design-system/primitives/skeleton";

import { ContentSection } from "./content-section";
import { ControlsSection } from "./controls-section";
import { DataSection } from "./data-section";
import { FormsSection } from "./forms-section";
import { GALLERY_SECTIONS } from "./gallery-sections";
import { NavigationSection } from "./navigation-section";
import { OverlaysSection } from "./overlays-section";
import { PatternsSection } from "./patterns-section";

// The charts are most of the gallery's weight: each section loads when the page renders it, so the
// controls at the top appear without waiting for WebGL, maps and every chart type.
const ChartsAnnotationsSection = lazy(async () => ({
  default: (await import("./charts-annotations-section")).ChartsAnnotationsSection,
}));
const ChartsFinanceSection = lazy(async () => ({
  default: (await import("./charts-finance-section")).ChartsFinanceSection,
}));
const ChartsFlowSection = lazy(async () => ({
  default: (await import("./charts-flow-section")).ChartsFlowSection,
}));
const ChartsSection = lazy(async () => ({
  default: (await import("./charts-section")).ChartsSection,
}));
const ChartsShapeSection = lazy(async () => ({
  default: (await import("./charts-shape-section")).ChartsShapeSection,
}));

const SECTION_CONTENT: Record<(typeof GALLERY_SECTIONS)[number]["id"], ReactNode> = {
  controls: <ControlsSection />,
  forms: <FormsSection />,
  navigation: <NavigationSection />,
  overlays: <OverlaysSection />,
  content: <ContentSection />,
  data: <DataSection />,
  charts: <ChartsSection />,
  "chart-annotations": <ChartsAnnotationsSection />,
  "finance-charts": <ChartsFinanceSection />,
  "shape-charts": <ChartsShapeSection />,
  "flow-charts": <ChartsFlowSection />,
  patterns: <PatternsSection />,
};

/** Every component in every state, at its real size: the site's Components page. */
export function GalleryPage() {
  return (
    <PageLayout>
      <PageHeader
        breadcrumb={
          <Breadcrumb.Root>
            <Breadcrumb.Item to="/">Docs</Breadcrumb.Item>
            <Breadcrumb.Current>Components</Breadcrumb.Current>
          </Breadcrumb.Root>
        }
        title="Components"
        description="Every component of the design system in every state, at its real size. Change the theme, accent and page width here or with ⌘K."
      />
      <AppearanceSection />
      {GALLERY_SECTIONS.map((section) => (
        <section
          key={section.id}
          id={section.id}
          aria-labelledby={`${section.id}-title`}
          className="flex scroll-mt-6 flex-col gap-3"
        >
          <h2 id={`${section.id}-title`} className="text-title font-semibold text-balance">
            {section.title}
          </h2>
          <Suspense fallback={<Skeleton shape="block" className="h-96" />}>
            {SECTION_CONTENT[section.id]}
          </Suspense>
        </section>
      ))}
    </PageLayout>
  );
}
