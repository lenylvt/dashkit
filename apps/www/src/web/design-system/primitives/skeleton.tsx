import { cn } from "../foundations/cn";

const SHAPES = {
  text: "h-4 rounded-xs",
  circle: "aspect-square rounded-full",
  block: "rounded-lg",
} as const;

type SkeletonProps = {
  shape?: keyof typeof SHAPES;
  /** Placement and size only (w-32, h-24): match the content it stands for, so nothing shifts. */
  className?: string;
};

/**
 * A placeholder shaped like the content that is loading; it pulses until Reveal swaps it for the
 * content. Hidden from screen readers.
 */
export function Skeleton({ shape = "text", className }: SkeletonProps) {
  return (
    <div aria-hidden className={cn("bg-fill animate-skeleton-pulse", SHAPES[shape], className)} />
  );
}
