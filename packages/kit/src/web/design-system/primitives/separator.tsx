import { Separator as BaseSeparator } from "@base-ui/react/separator";

import { cn } from "../foundations/cn";

const ORIENTATIONS = {
  horizontal: "h-px w-full",
  vertical: "w-px self-stretch",
} as const;

type SeparatorProps = {
  orientation?: keyof typeof ORIENTATIONS;
  /** Placement only, such as a margin. */
  className?: string;
};

/** Splits two groups of content or controls. Prefer space between groups; use a line when space alone does not read. */
export function Separator({ orientation = "horizontal", className }: SeparatorProps) {
  return (
    <BaseSeparator
      orientation={orientation}
      className={cn("shrink-0 bg-divider", ORIENTATIONS[orientation], className)}
    />
  );
}
