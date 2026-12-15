import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { useId } from "react";

import { cn } from "../foundations/cn";
import { Checkbox } from "./checkbox";

/** One option of a CheckboxGroup, with an optional line of description. */
export type CheckboxOption<T extends string> = { value: T; label: string; description?: string };

type CheckboxGroupProps<T extends string> = {
  /** The visible question, such as "Email me about". */
  label: string;
  options: ReadonlyArray<CheckboxOption<T>>;
  value: ReadonlyArray<T>;
  onValueChange: (value: Array<T>) => void;
  className?: string;
};

/** Several options that can be picked together, saved with a form. For one, use Checkbox. */
export function CheckboxGroup<T extends string>({
  label,
  options,
  value,
  onValueChange,
  className,
}: CheckboxGroupProps<T>) {
  const labelId = useId();
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div id={labelId} className="text-body font-medium">
        {label}
      </div>
      <BaseCheckboxGroup
        aria-labelledby={labelId}
        value={[...value]}
        onValueChange={(next) =>
          onValueChange(
            options.filter((option) => next.includes(option.value)).map((option) => option.value),
          )
        }
        className="flex flex-col gap-3"
      >
        {options.map((option) => (
          <Checkbox
            key={option.value}
            value={option.value}
            label={option.label}
            description={option.description}
          />
        ))}
      </BaseCheckboxGroup>
    </div>
  );
}
