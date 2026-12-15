import { Combobox as BaseCombobox } from "@base-ui/react/combobox";

import { ChevronDownIcon } from "../foundations/icons";
import { ComboboxPopup } from "./combobox-popup";
import type { ComboboxOption } from "./combobox-popup";
import { Field } from "./field";
import { Icon } from "./icon";

export type { ComboboxOption };

type ComboboxProps<T extends string> = {
  /** The label above the field. */
  label: string;
  /** hidden: for screen readers only, where the row says it (a FilterBar, a SettingsRow). */
  labelVisibility?: "visible" | "hidden";
  options: ReadonlyArray<ComboboxOption<T>>;
  value: ComboboxOption<T> | null;
  onValueChange: (value: ComboboxOption<T> | null) => void;
  placeholder?: string;
  /** What to say when nothing matches, such as "No country matches". */
  emptyLabel?: string;
  /** local: filters options as you type. server: options are already the results for inputValue (a search query). */
  filtering?: "local" | "server";
  /** The typed text, to send it to the server; pair with filtering="server". */
  inputValue?: string;
  onInputValueChange?: (inputValue: string) => void;
  className?: string;
};

/**
 * Picks one value from a long list by typing to filter it (countries, people). For a short list,
 * use Select; for free text with suggestions, Autocomplete.
 */
export function Combobox<T extends string>({
  label,
  labelVisibility = "visible",
  options,
  value,
  onValueChange,
  placeholder,
  emptyLabel = "Nothing matches. Try another word.",
  filtering = "local",
  inputValue,
  onInputValueChange,
  className,
}: ComboboxProps<T>) {
  return (
    <BaseCombobox.Root
      // The first match is highlighted as you type, so Enter picks it.
      autoHighlight
      items={options}
      value={value}
      onValueChange={onValueChange}
      inputValue={inputValue}
      onInputValueChange={(next) => onInputValueChange?.(next)}
      // null turns Base UI's own filter off: the server has already narrowed the options.
      {...(filtering === "server" ? { filter: null } : {})}
      itemToStringLabel={(option: ComboboxOption<T>) => option.label}
      isItemEqualToValue={(option, selected) => option.value === selected.value}
    >
      {/* Field labels the input; Combobox.Label would only label the trigger. */}
      <Field.Root className={className}>
        <Field.Label visibility={labelVisibility}>{label}</Field.Label>
        <BaseCombobox.InputGroup className="flex h-control items-center rounded-full bg-surface ps-4 pe-1 inset-ring inset-ring-field-edge has-data-disabled:opacity-50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent-solid">
          <BaseCombobox.Input
            placeholder={placeholder}
            className="h-full min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-tertiary-foreground pointer-coarse:text-prose"
          />
          <BaseCombobox.Trigger
            aria-label="Show options"
            className="flex size-7 items-center justify-center rounded-full text-tertiary-foreground hit-area pressable hover:bg-hover"
          >
            <Icon icon={ChevronDownIcon} />
          </BaseCombobox.Trigger>
        </BaseCombobox.InputGroup>
      </Field.Root>
      <ComboboxPopup<T> emptyLabel={emptyLabel} />
    </BaseCombobox.Root>
  );
}
