import { createFormHookContexts } from "@tanstack/react-form";

// One pair of contexts for every form, so field and form parts work inside any useAppForm.
export const { fieldContext, formContext, useFieldContext, useFormContext } =
  createFormHookContexts();
