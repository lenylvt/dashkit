import { createFormHook } from "@tanstack/react-form";

import { fieldContext, formContext } from "./form-context";
import { FormRoot } from "./form-root";
import { SubmitButton } from "./submit-button";
import { CheckboxField } from "./checkbox-field";
import { DateField } from "./date-field";
import { NumberInputField } from "./number-input-field";
import { SelectField } from "./select-field";
import { TextAreaField } from "./text-area-field";
import { TextField } from "./text-field";

/**
 * TanStack Form with the design system's fields built in: `<form.AppForm><form.Root>`, then
 * `<form.AppField name="email">{(field) => <field.TextField … />}</form.AppField>` and
 * `<form.SubmitButton>`. Fields: TextField, TextAreaField, NumberInputField, SelectField,
 * CheckboxField, DateField. Validate with the same Zod schema as the API: validators.onChange.
 */
export const { useAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: {
    TextField,
    TextAreaField,
    NumberInputField,
    SelectField,
    CheckboxField,
    DateField,
  },
  formComponents: { Root: FormRoot, SubmitButton },
});
