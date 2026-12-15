import { Field } from "@/web/design-system/primitives/field";
import { Select } from "@/web/design-system/primitives/select";
import type { SelectOption } from "@/web/design-system/primitives/select";

import { useFieldContext } from "./form-context";
import { useFieldError } from "./use-field-error";

type SelectFieldProps<Value extends string> = {
  label: string;
  options: ReadonlyArray<SelectOption<Value>>;
  placeholder?: string;
};

/** One value from a short list, bound to its form field, with its error after submit. */
export function SelectField<Value extends string>({
  label,
  options,
  placeholder,
}: SelectFieldProps<Value>) {
  const field = useFieldContext<Value | null>();
  const error = useFieldError();

  return (
    <Field.Root name={field.name} invalid={error !== undefined}>
      <Select
        label={label}
        options={options}
        value={field.state.value}
        onValueChange={field.handleChange}
        placeholder={placeholder}
      />
      <Field.Error>{error}</Field.Error>
    </Field.Root>
  );
}
