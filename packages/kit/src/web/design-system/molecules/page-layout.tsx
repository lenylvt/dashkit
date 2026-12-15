import type { ReactNode } from "react";

import { cn } from "../foundations/cn";
import { usePageWidth } from "../foundations/page-width";

// Large takes the whole width beside the sidebar: boards and wide tables.
const MAX_WIDTH = {
  small: "max-w-page-small",
  medium: "max-w-page-medium",
  large: "",
} as const;

/**
 * The frame of every page inside AppShell: the width the person picked (foundations/page-width),
 * centred, with the page's padding. Its first child is the PageHeader, whose top row lines up with
 * AppShell's sidebar toggle. Every page uses it, so all pages share one width.
 */
export function PageLayout({ children }: { children: ReactNode }) {
  const width = usePageWidth();

  return (
    <div
      className={cn(
        "mx-auto flex w-full flex-col gap-8 px-4 pt-2 pb-8 md:px-6 md:pb-12",
        MAX_WIDTH[width],
      )}
    >
      {children}
    </div>
  );
}
