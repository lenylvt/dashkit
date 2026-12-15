import { Input as BaseInput } from "@base-ui/react/input";
import type { ComponentProps } from "react";

import { cn } from "../foundations/cn";

type TextareaProps = Omit<ComponentProps<"textarea">, "className"> & { className?: string };

/**
 * Several lines of text, such as a description or a note; it grows from three lines. Pair it with
 * a visible label (Field). For one line, use Input.
 */
export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <BaseInput
      render={<textarea rows={3} {...props} />}
      className={cn(
        // The same edge, focus ring and invalid state as Input, with a radius that suits a block.
        "field-sizing-content min-h-20 w-full min-w-0 resize-y rounded-lg bg-surface px-4 py-2 text-body text-primary-foreground inset-ring inset-ring-control-edge outline-accent-solid placeholder:text-tertiary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 data-invalid:inset-ring-danger-solid data-disabled:opacity-50 pointer-coarse:text-prose",
        className,
      )}
    />
  );
}
