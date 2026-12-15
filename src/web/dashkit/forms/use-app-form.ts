import { createFormHook } from "@tanstack/react-form";

import { fieldContext, formContext } from "./form-context";
import { FormRoot } from "./form-root";
import { SubmitButton } from "./submit-button";
import { TextField } from "./text-field";

/**
 * TanStack Form with the design system's fields built in: `<form.AppForm><form.Root>`, then
 * `<form.AppField name="email">{(field) => <field.TextField … />}</form.AppField>` and
 * `<form.SubmitButton>`. Validate with the same Zod schema as the API: validators.onChange.
 */
export const { useAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { TextField },
  formComponents: { Root: FormRoot, SubmitButton },
});
