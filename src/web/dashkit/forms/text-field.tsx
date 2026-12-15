import { useStore } from "@tanstack/react-form";

import { Field } from "@/web/design-system/primitives/field";
import { Input } from "@/web/design-system/primitives/input";

import { firstErrorMessage } from "./field-error";
import { useFieldContext } from "./form-context";

type TextFieldProps = {
  label: string;
  /** Help under the field, such as "At least 10 characters". */
  description?: string;
  type?: "text" | "email" | "password" | "url" | "tel" | "search";
  /** Always set it: password managers and autofill rely on it ("email", "current-password"). */
  autoComplete: string;
  inputMode?: "text" | "email" | "url" | "tel" | "numeric" | "decimal" | "search";
  placeholder?: string;
};

/**
 * A text field bound to its form field: label, input, help and the first error, shown once the
 * form has been submitted, then kept current as the person fixes it.
 */
export function TextField({
  label,
  description,
  type = "text",
  autoComplete,
  inputMode,
  placeholder,
}: TextFieldProps) {
  const field = useFieldContext<string>();
  const hasSubmitted = useStore(field.form.store, (state) => state.submissionAttempts > 0);
  const error = hasSubmitted ? firstErrorMessage(field.state.meta.errors) : undefined;

  return (
    <Field.Root name={field.name} invalid={error !== undefined}>
      <Field.Label>{label}</Field.Label>
      <Input
        type={type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        placeholder={placeholder}
        value={field.state.value}
        onChange={(event) => field.handleChange(event.target.value)}
        onBlur={field.handleBlur}
      />
      {/* The error replaces the hint: both would say the same thing twice. */}
      {description !== undefined && error === undefined && (
        <Field.Description>{description}</Field.Description>
      )}
      <Field.Error>{error}</Field.Error>
    </Field.Root>
  );
}
