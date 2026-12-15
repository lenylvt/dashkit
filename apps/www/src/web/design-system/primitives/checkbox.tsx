import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { m } from "motion/react";
import type { ComponentProps } from "react";

import { cn } from "../foundations/cn";
import { spring } from "../foundations/springs";

type CheckboxProps = Omit<ComponentProps<typeof BaseCheckbox.Root>, "className" | "render"> & {
  /** What checking it means ("Email me a receipt"). */
  label: string;
  /**
   * visible (default) beside the box. hidden only where the context already says it, such as a row
   * checkbox in a table; screen readers still read it.
   */
  labelVisibility?: "visible" | "hidden";
  /** One line of help under the label. */
  description?: string;
  className?: string;
};

/**
 * Picks an option that applies when the form is saved, or one of several in a list. For a setting
 * that applies at once, use Switch. Pair it with a visible label.
 */
export function Checkbox({
  label,
  labelVisibility = "visible",
  description,
  className,
  ...props
}: CheckboxProps) {
  return (
    <label className={cn("flex items-start gap-3 text-body select-none", className)}>
      {/* The box sits in a box the height of the label's line, so both stay aligned. */}
      <span className="flex h-5 shrink-0 items-center">
        <BaseCheckbox.Root
          {...props}
          className={cn(
            "relative inline-flex size-5 shrink-0 items-center justify-center rounded-sm bg-surface text-on-accent shadow-border inset-ring inset-ring-control-edge",
            "data-checked:bg-accent-solid data-checked:shadow-accent data-checked:inset-ring-0 data-indeterminate:bg-accent-solid data-indeterminate:shadow-accent data-indeterminate:inset-ring-0 data-disabled:opacity-50",
            "after:absolute after:-inset-2 pointer-coarse:after:-inset-3",
          )}
        >
          {/* Kept mounted so the tick draws when checked, but not on page load (initial={false}). */}
          <BaseCheckbox.Indicator
            keepMounted
            render={(indicatorProps, state) => (
              <span {...indicatorProps}>
                <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5">
                  {/* "Some selected": a dash, drawn like the tick. */}
                  <m.path
                    d="M4 8h8"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    initial={false}
                    animate={{
                      pathLength: state.indeterminate ? 1 : 0,
                      opacity: state.indeterminate ? 1 : 0,
                    }}
                    transition={spring.fast}
                  />
                  <m.path
                    d="M3.5 8.5 6.5 11.5 12.5 4.5"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={false}
                    // Opacity too: a zero-length round-capped path still draws a dot.
                    animate={{
                      pathLength: state.checked && !state.indeterminate ? 1 : 0,
                      opacity: state.checked && !state.indeterminate ? 1 : 0,
                    }}
                    transition={spring.fast}
                  />
                </svg>
              </span>
            )}
          />
        </BaseCheckbox.Root>
      </span>
      <span className={cn("flex flex-col gap-0.5", labelVisibility === "hidden" && "sr-only")}>
        {label}
        {description !== undefined && (
          <span className="text-caption text-secondary-foreground break-words text-pretty">
            {description}
          </span>
        )}
      </span>
    </label>
  );
}
