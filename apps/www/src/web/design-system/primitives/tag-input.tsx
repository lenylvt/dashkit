import { Combobox as BaseCombobox } from "@base-ui/react/combobox";

import { CHIP, CHIP_REMOVE } from "../foundations/chip";
import { CloseIcon } from "../foundations/icons";
import { ComboboxPopup } from "./combobox-popup";
import type { ComboboxOption } from "./combobox-popup";
import { Field } from "./field";
import { Icon } from "./icon";

type TagInputProps<T extends string> = {
  /** The visible label above the field ("Labels"). */
  label: string;
  options: ReadonlyArray<ComboboxOption<T>>;
  value: ReadonlyArray<ComboboxOption<T>>;
  onValueChange: (value: Array<ComboboxOption<T>>) => void;
  placeholder?: string;
  emptyLabel?: string;
  className?: string;
};

/**
 * Several values from a list, shown as chips inside the field: type to filter, Enter to add,
 * Backspace or the × to remove. For one value, use Combobox; for a few fixed options, CheckboxGroup.
 */
export function TagInput<T extends string>({
  label,
  options,
  value,
  onValueChange,
  placeholder,
  emptyLabel = "Nothing matches. Try another word.",
  className,
}: TagInputProps<T>) {
  return (
    <BaseCombobox.Root
      // The first match is highlighted as you type, so Enter picks it.
      autoHighlight
      multiple
      items={options}
      value={[...value]}
      onValueChange={(next, details) => {
        // Escape closes the list and keeps the chips: Base UI would otherwise clear them all at once.
        if (details.reason === "escape-key") {
          return;
        }
        onValueChange(next);
      }}
      itemToStringLabel={(option: ComboboxOption<T>) => option.label}
      isItemEqualToValue={(option, selected) => option.value === selected.value}
    >
      <Field.Root className={className}>
        <Field.Label>{label}</Field.Label>
        {/* rounded-xl is half the control height: a pill on one line, a soft box once it wraps. */}
        <BaseCombobox.Chips className="flex min-h-control flex-wrap items-center gap-1 rounded-xl bg-surface p-1 inset-ring inset-ring-control-edge has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent-solid">
          <BaseCombobox.Value>
            {(selected: Array<ComboboxOption<T>>) =>
              selected.map((option) => (
                <BaseCombobox.Chip key={option.value} aria-label={option.label} className={CHIP}>
                  <span title={option.label} className="min-w-0 truncate">
                    {option.label}
                  </span>
                  <BaseCombobox.ChipRemove
                    aria-label={`Remove ${option.label}`}
                    className={CHIP_REMOVE}
                  >
                    <Icon icon={CloseIcon} size="small" />
                  </BaseCombobox.ChipRemove>
                </BaseCombobox.Chip>
              ))
            }
          </BaseCombobox.Value>
          <BaseCombobox.Input
            placeholder={value.length === 0 ? placeholder : undefined}
            className="h-7 min-w-24 flex-1 bg-transparent px-2 text-body outline-none placeholder:text-tertiary-foreground pointer-coarse:text-prose"
          />
        </BaseCombobox.Chips>
      </Field.Root>
      <ComboboxPopup<T> emptyLabel={emptyLabel} />
    </BaseCombobox.Root>
  );
}
