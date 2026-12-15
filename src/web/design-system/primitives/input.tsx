import { Input as BaseInput } from "@base-ui/react/input";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../foundations/cn";
import { CloseIcon } from "../foundations/icons";
import { Icon } from "./icon";
import type { IconGlyph } from "./icon";
import { IconButton } from "./icon-button";

type InputProps = Omit<ComponentProps<typeof BaseInput>, "className" | "render" | "size"> & {
  /** A leading icon, such as search. */
  icon?: IconGlyph;
  /** Trailing content inside the field, such as a Shortcut. */
  end?: ReactNode;
  /** Shows a clear button while the field has text (a search); the field keeps its focus. */
  onClear?: () => void;
  className?: string;
};

/**
 * A one-line text field. Always pair it with a visible label (Field), except a search field whose
 * purpose its icon and placeholder carry, which then takes an aria-label.
 */
export function Input({ icon, end, onClear, className, ...props }: InputProps) {
  const hasValue = typeof props.value === "string" && props.value !== "";
  const clearButton = onClear && hasValue && (
    <IconButton icon={CloseIcon} label="Clear" size="small" onClick={onClear} />
  );
  return (
    <div
      className={cn(
        // The edge reaches 3:1 against the surface, so an empty field still reads as a field.
        "flex h-control w-full min-w-0 items-center gap-2 rounded-full bg-surface ps-4 pe-2 inset-ring inset-ring-control-edge",
        "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent-solid",
        "has-data-invalid:inset-ring-danger-solid",
        "has-data-disabled:opacity-50",
        icon && "ps-3",
        !end && !clearButton && "pe-4",
        className,
      )}
    >
      {icon && <Icon icon={icon} className="text-tertiary-foreground" />}
      <BaseInput
        {...props}
        className="h-full min-w-0 flex-1 bg-transparent text-body text-primary-foreground outline-none placeholder:text-tertiary-foreground pointer-coarse:text-prose"
      />
      {clearButton}
      {end}
    </div>
  );
}
