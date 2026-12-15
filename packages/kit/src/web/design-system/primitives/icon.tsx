import type { ComponentType, SVGProps } from "react";

import { cn } from "../foundations/cn";

/** A glyph component from foundations/icons.ts. */
export type IconGlyph = ComponentType<SVGProps<SVGSVGElement> & { strokeWidth?: number | string }>;

const SIZES = {
  /** The region's icon size: 16px, 14px when compact. */
  default: "size-icon",
  /** Inside a key cap or a badge. */
  small: "size-3",
} as const;

type IconProps = {
  /** A glyph from foundations/icons.ts. */
  icon: IconGlyph;
  /** Only when the icon is the sole content that says something; decorative icons stay hidden. */
  label?: string;
  size?: keyof typeof SIZES;
  className?: string;
};

/** One size and one stroke for every icon; sized by the region's density. */
export function Icon({ icon: Glyph, label, size = "default", className }: IconProps) {
  return (
    <Glyph
      aria-hidden={label === undefined ? true : undefined}
      aria-label={label}
      role={label === undefined ? undefined : "img"}
      strokeWidth={2}
      className={cn("shrink-0", SIZES[size], className)}
    />
  );
}
