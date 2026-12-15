import { m } from "motion/react";

import { cn } from "../foundations/cn";
import { spring } from "../foundations/springs";

const VARIANTS = {
  /** On a plain track (tabs). */
  fill: "bg-fill",
  /** Lifted off a filled track (segmented control). */
  raised: "bg-fill shadow-border",
} as const;

type ActivePillProps = {
  /** Shared by every item of one group (useId), so the pill slides from item to item. */
  layoutId: string;
  variant?: keyof typeof VARIANTS;
};

/**
 * Tabs sliding: the pill under the selected item, which slides to the next one. Render it inside
 * the selected item only (position: relative), and give the items activeLabelClass.
 */
export function ActivePill({ layoutId, variant = "fill" }: ActivePillProps) {
  return (
    <m.span
      layoutId={layoutId}
      transition={spring.moderate}
      className={cn("absolute inset-0 -z-10 rounded-full will-change-transform", VARIANTS[variant])}
    />
  );
}

/** The label over an ActivePill: its color fades with the moving pill instead of flipping first. */
export function activeLabelClass(isActive: boolean) {
  return cn(
    "transition-colors duration-(--duration-moderate) ease-out",
    isActive
      ? "text-primary-foreground"
      : "text-secondary-foreground hover:text-primary-foreground hover:duration-0",
  );
}
