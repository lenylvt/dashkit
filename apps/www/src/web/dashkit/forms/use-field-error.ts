import { useStore } from "@tanstack/react-form";

import { firstErrorMessage } from "./field-error";
import { useFieldContext } from "./form-context";

/** The field's first error, once the form has been submitted; then it follows every change. */
export function useFieldError() {
  const field = useFieldContext<unknown>();
  const hasSubmitted = useStore(field.form.store, (state) => state.submissionAttempts > 0);
  return hasSubmitted ? firstErrorMessage(field.state.meta.errors) : undefined;
}
