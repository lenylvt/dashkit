import { DatePicker } from "@/web/design-system/molecules/date-picker";
import { Field } from "@/web/design-system/primitives/field";

import { useFieldContext } from "./form-context";
import { dateToPlainDate, plainDateToDate } from "./plain-date";
import { useFieldError } from "./use-field-error";

type DateFieldProps = { label: string; placeholder?: string };

/** A calendar day bound to its form field as "YYYY-MM-DD" (null while empty), with its error. */
export function DateField({ label, placeholder = "Pick a date" }: DateFieldProps) {
  const field = useFieldContext<string | null>();
  const error = useFieldError();

  return (
    <Field.Root name={field.name} invalid={error !== undefined}>
      <DatePicker
        label={label}
        placeholder={placeholder}
        value={field.state.value === null ? null : plainDateToDate(field.state.value)}
        onValueChange={(date) => field.handleChange(dateToPlainDate(date))}
      />
      <Field.Error>{error}</Field.Error>
    </Field.Root>
  );
}
