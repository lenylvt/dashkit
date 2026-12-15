import { Button as BaseButton } from "@base-ui/react/button";
import { isValidElement } from "react";
import type { ComponentProps, ReactElement } from "react";

import { cn } from "../foundations/cn";
import { Icon } from "./icon";
import type { IconGlyph } from "./icon";

const SIZES = {
  default: "size-control",
  /** Inside a field or a chip row, where a full control would crowd the text. */
  small: "size-7",
} as const;

const VARIANTS = {
  secondary: "bg-surface text-primary-foreground shadow-border hover:shadow-border-hover",
  ghost: "text-secondary-foreground hover:bg-hover hover:text-primary-foreground",
} as const;

type IconButtonProps = Omit<
  ComponentProps<typeof BaseButton>,
  "className" | "render" | "children" | "aria-label"
> & {
  /** A glyph, or an element that animates between glyphs (an icon swap, as in CopyButton). */
  icon: IconGlyph | ReactElement;
  /** What the button does ("Copy link"), not what the icon shows ("Chain"). */
  label: string;
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  className?: string;
};

/** A button whose only content is an icon. Square, same height as every control. */
export function IconButton({
  icon,
  label,
  variant = "ghost",
  size = "default",
  className,
  ...props
}: IconButtonProps) {
  return (
    <BaseButton
      {...props}
      aria-label={label}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full select-none",
        SIZES[size],
        "hit-area pressable",
        "data-disabled:opacity-50",
        VARIANTS[variant],
        className,
      )}
    >
      {isValidElement(icon) ? icon : <Icon icon={icon} />}
    </BaseButton>
  );
}
