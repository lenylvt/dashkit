import { Field } from "@/web/design-system/primitives/field";
import { Textarea } from "@/web/design-system/primitives/textarea";

import { useFieldContext } from "./form-context";
import { useFieldError } from "./use-field-error";

type TextAreaFieldProps = { label: string; description?: string; placeholder?: string };

/** Several lines of text bound to its form field, with its error after submit. */
export function TextAreaField({ label, description, placeholder }: TextAreaFieldProps) {
  const field = useFieldContext<string>();
  const error = useFieldError();

  return (
    <Field.Root name={field.name} invalid={error !== undefined}>
      <Field.Label>{label}</Field.Label>
      <Textarea
        placeholder={placeholder}
        value={field.state.value}
        onChange={(event) => field.handleChange(event.target.value)}
        onBlur={field.handleBlur}
      />
      {description !== undefined && error === undefined && (
        <Field.Description>{description}</Field.Description>
      )}
      <Field.Error>{error}</Field.Error>
    </Field.Root>
  );
}
