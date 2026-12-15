import type { ReactNode } from "react";

import { cn } from "../foundations/cn";

/** One key cap. To show a shortcut, use Shortcut, which formats it for the user's platform. */
export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-6 min-w-6 items-center justify-center rounded-sm bg-page px-1.5 font-sans text-caption font-medium text-secondary-foreground tabular-nums shadow-border select-none",
        className,
      )}
    >
      {children}
    </kbd>
  );
}
