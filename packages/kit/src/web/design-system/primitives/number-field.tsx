import { Field as BaseField } from "@base-ui/react/field";
import { useId } from "react";
import { NumberField as BaseNumberField } from "@base-ui/react/number-field";

import { cn } from "../foundations/cn";
import { MinusIcon, PlusIcon } from "../foundations/icons";
import { Icon } from "./icon";

type NumberFieldProps = {
  /** The visible label, such as "Seats". */
  label: string;
  value: number | null;
  onValueChange: (value: number | null) => void;
  /** Runs once the value settles (blur, Enter, a released stepper), to save it without a request per keystroke. */
  onValueCommitted?: (value: number | null) => void;
  /** Turns the field off and says why under it, such as "Your plan has a fixed number of seats". */
  disabledReason?: string;
  min?: number;
  max?: number;
  step?: number;
  /** How the number reads, such as { style: "currency", currency: "EUR" }; in the user's locale. */
  format?: Intl.NumberFormatOptions;
  name?: string;
  className?: string;
};

const STEPPER =
  "flex size-control shrink-0 items-center justify-center rounded-full text-secondary-foreground select-none hit-area pressable hover:bg-hover hover:text-primary-foreground data-disabled:opacity-50";

/** A number typed, or stepped with the buttons, the arrow keys or the wheel. */
export function NumberField({
  label,
  value,
  onValueChange,
  onValueCommitted,
  disabledReason,
  min,
  max,
  step = 1,
  format,
  name,
  className,
}: NumberFieldProps) {
  const reasonId = useId();
  return (
    <BaseField.Root
      disabled={disabledReason !== undefined}
      className={cn("flex flex-col gap-1.5", className)}
    >
      <BaseField.Label className="text-body font-medium">{label}</BaseField.Label>
      <BaseNumberField.Root
        value={value}
        onValueChange={onValueChange}
        onValueCommitted={(committed) => onValueCommitted?.(committed)}
        disabled={disabledReason !== undefined}
        aria-describedby={disabledReason === undefined ? undefined : reasonId}
        min={min}
        max={max}
        step={step}
        format={format}
        name={name}
      >
        <BaseNumberField.Group className="flex h-control items-center rounded-full bg-surface inset-ring inset-ring-field-edge data-disabled:opacity-50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent-solid">
          <BaseNumberField.Decrement aria-label={`Decrease ${label}`} className={STEPPER}>
            <Icon icon={MinusIcon} />
          </BaseNumberField.Decrement>
          <BaseNumberField.Input className="h-full min-w-0 flex-1 bg-transparent text-center text-body tabular-nums outline-none pointer-coarse:text-prose" />
          <BaseNumberField.Increment aria-label={`Increase ${label}`} className={STEPPER}>
            <Icon icon={PlusIcon} />
          </BaseNumberField.Increment>
        </BaseNumberField.Group>
      </BaseNumberField.Root>
      {disabledReason !== undefined && (
        <p id={reasonId} className="text-caption text-secondary-foreground">
          {disabledReason}
        </p>
      )}
    </BaseField.Root>
  );
}
