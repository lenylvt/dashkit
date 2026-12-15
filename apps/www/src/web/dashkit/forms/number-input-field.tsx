import { Field } from "@/web/design-system/primitives/field";
import { NumberField } from "@/web/design-system/primitives/number-field";

import { useFieldContext } from "./form-context";
import { useFieldError } from "./use-field-error";

type NumberInputFieldProps = {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  /** How it reads: { style: "currency", currency: "EUR" }, in the reader's locale. */
  format?: Intl.NumberFormatOptions;
};

/** A number bound to its form field (null while empty), with its error after submit. */
export function NumberInputField({ label, min, max, step, format }: NumberInputFieldProps) {
  const field = useFieldContext<number | null>();
  const error = useFieldError();

  return (
    <Field.Root name={field.name} invalid={error !== undefined}>
      <NumberField
        label={label}
        value={field.state.value}
        onValueChange={field.handleChange}
        min={min}
        max={max}
        step={step}
        format={format}
      />
      <Field.Error>{error}</Field.Error>
    </Field.Root>
  );
}
