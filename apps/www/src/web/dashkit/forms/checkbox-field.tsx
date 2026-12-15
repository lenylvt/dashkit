import { Checkbox } from "@/web/design-system/primitives/checkbox";

import { useFieldContext } from "./form-context";

type CheckboxFieldProps = { label: string; description?: string };

/** A yes or no saved with the form, bound to its form field. */
export function CheckboxField({ label, description }: CheckboxFieldProps) {
  const field = useFieldContext<boolean>();

  return (
    <Checkbox
      label={label}
      description={description}
      checked={field.state.value}
      onCheckedChange={(isChecked) => field.handleChange(isChecked)}
    />
  );
}
