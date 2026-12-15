import { OTPField } from "@base-ui/react/otp-field";
import { useId } from "react";

import { cn } from "../foundations/cn";

type OtpFieldProps = {
  /** The visible label, such as "Verification code". */
  label: string;
  /** Says where the code came from, such as "Sent to your email". */
  description?: string;
  length?: number;
  value: string;
  onValueChange: (value: string) => void;
  /** Runs once every box is filled, so the user never presses a submit button. */
  onComplete?: (value: string) => void;
  /** Locks the boxes and says why in place of the description, such as "Checking the code…" while it is verified. */
  disabledReason?: string;
  className?: string;
};

/** A one-time code, one box per character; paste fills every box. */
export function OtpField({
  label,
  description,
  length = 6,
  value,
  onValueChange,
  onComplete,
  disabledReason,
  className,
}: OtpFieldProps) {
  const hint = disabledReason ?? description;
  const id = useId();
  const slots = Array.from({ length }, (_, position) => `${id}-${position}`);
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-body font-medium">
        {label}
      </label>
      <OTPField.Root
        id={id}
        length={length}
        value={value}
        onValueChange={(next) => {
          onValueChange(next);
          if (next.length === length) {
            onComplete?.(next);
          }
        }}
        disabled={disabledReason !== undefined}
        aria-describedby={hint === undefined ? undefined : `${id}-description`}
        className="flex gap-1.5"
      >
        {slots.map((slot, position) => (
          <OTPField.Input
            key={slot}
            aria-label={position === 0 ? label : `Character ${position + 1} of ${length}`}
            // Boxes share the row and stop at a square: six fit in 320px.
            className="aspect-square h-auto max-w-10 min-w-0 flex-1 rounded-md bg-surface text-center text-title font-medium tabular-nums inset-ring inset-ring-field-edge outline-accent-solid data-disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2"
          />
        ))}
      </OTPField.Root>
      {/* role="status": the reason is read out when verifying starts and the boxes lock. */}
      <p
        id={`${id}-description`}
        role="status"
        className="text-caption text-secondary-foreground empty:hidden"
      >
        {hint}
      </p>
    </div>
  );
}
