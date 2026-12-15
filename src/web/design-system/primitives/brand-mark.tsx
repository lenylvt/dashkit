import { cn } from "../foundations/cn";
import { Icon } from "./icon";
import type { IconGlyph } from "./icon";

const SIZES = {
  /** Beside the product's name, in the sidebar. */
  default: "size-7 rounded-md",
  /** Alone above a title, on a page without navigation (sign in). */
  large: "size-10 rounded-lg",
} as const;

type BrandMarkProps = {
  /** The product's mark, from foundations/icons.ts. */
  icon: IconGlyph;
  size?: keyof typeof SIZES;
};

/** The product's mark: its icon on the accent, the one place the brand color fills a shape. */
export function BrandMark({ icon, size = "default" }: BrandMarkProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center bg-accent-solid text-on-accent",
        SIZES[size],
      )}
    >
      <Icon icon={icon} />
    </span>
  );
}
