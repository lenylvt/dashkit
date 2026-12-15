import type { ReactNode } from "react";

import { cn } from "../foundations/cn";
import { Icon } from "./icon";
import type { IconGlyph } from "./icon";

const VARIANTS = {
  neutral: "bg-fill text-secondary-foreground",
  accent: "bg-accent-subtle text-accent-text",
} as const;

type BadgeProps = {
  variant?: keyof typeof VARIANTS;
  icon?: IconGlyph;
  /** Written in sentence case; it shows in capitals. */
  children: ReactNode;
  className?: string;
};

/** A short mono label for a category or status (Design, Code, Beta). Never a button. */
export function Badge({ variant = "neutral", icon, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 font-mono text-micro font-medium tracking-label whitespace-nowrap uppercase select-none",
        icon && "ps-2",
        VARIANTS[variant],
        className,
      )}
    >
      {icon && <Icon icon={icon} />}
      {children}
    </span>
  );
}
