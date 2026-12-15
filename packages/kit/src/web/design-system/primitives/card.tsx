import { m, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

import { cn } from "../foundations/cn";
import { spring } from "../foundations/springs";
import { useMeasure } from "../foundations/use-measure";

type PartProps = { children: ReactNode; className?: string };

/**
 * The outer shell: a 4px ring around one or more panels. Its radius is the panel radius plus that
 * 4px, so the corners stay concentric.
 */
function Root({ children, className }: PartProps) {
  return (
    <div className={cn("flex flex-col gap-1 rounded-xl bg-surface p-1 shadow-border", className)}>
      {children}
    </div>
  );
}

const PANEL_PADDING = { default: "p-6", compact: "p-4", none: "" } as const;

type PanelProps = PartProps & {
  padding?: keyof typeof PANEL_PADDING;
  /**
   * animate: the panel's height follows its content (tabs, a reveal, steps), so what is below
   * slides instead of jumping. none: it changes at once.
   */
  resize?: "none" | "animate";
};

/** One block of content inside Card.Root. Several panels stack or sit in a grid. */
function Panel({ children, padding = "default", resize = "none", className }: PanelProps) {
  if (resize === "animate") {
    return (
      <ResizingPanel padding={padding} className={className}>
        {children}
      </ResizingPanel>
    );
  }
  return (
    <div className={cn("rounded-lg bg-page shadow-hairline", PANEL_PADDING[padding], className)}>
      {children}
    </div>
  );
}

/** Measures a wrapper inside and animates to its height, never measuring what it animates. */
function ResizingPanel({
  children,
  padding,
  className,
}: PartProps & { padding: keyof typeof PANEL_PADDING }) {
  const [measureRef, bounds] = useMeasure<HTMLDivElement>();
  const isReduced = useReducedMotion() === true;
  return (
    <m.div
      // clip, not hidden: a hidden box can still be scrolled by focus or scrollIntoView, shifting content.
      className={cn("overflow-clip rounded-lg bg-page shadow-hairline", className)}
      initial={false}
      animate={{ height: bounds.height > 0 ? bounds.height : "auto" }}
      transition={isReduced ? { duration: 0 } : spring.slow}
    >
      <div ref={measureRef} className={PANEL_PADDING[padding]}>
        {children}
      </div>
    </m.div>
  );
}

/** A surface that groups related content. Always Card.Root with at least one Card.Panel. */
export const Card = { Root, Panel };
