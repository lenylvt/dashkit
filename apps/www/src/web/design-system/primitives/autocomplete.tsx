import { Autocomplete as BaseAutocomplete } from "@base-ui/react/autocomplete";
import { Field as BaseField } from "@base-ui/react/field";

import { cn } from "../foundations/cn";
import { MENU_ROW } from "../foundations/menu-row";
import { POPUP_OFFSET } from "../foundations/popup-offset";

type AutocompleteProps = {
  /** The visible label above the field. */
  label: string;
  /** Suggestions; the typed text stays valid even when none matches. */
  suggestions: ReadonlyArray<string>;
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  name?: string;
  className?: string;
};

/**
 * Free text with suggestions as you type (a tag, a city). To force one value from a list, use
 * Combobox.
 */
export function Autocomplete({
  label,
  suggestions,
  value,
  onValueChange,
  placeholder,
  name,
  className,
}: AutocompleteProps) {
  return (
    <BaseField.Root name={name} className={cn("flex flex-col gap-1.5", className)}>
      <BaseField.Label className="text-body font-medium">{label}</BaseField.Label>
      <BaseAutocomplete.Root items={[...suggestions]} value={value} onValueChange={onValueChange}>
        <BaseAutocomplete.Input
          placeholder={placeholder}
          className="h-control w-full min-w-0 rounded-full bg-surface px-4 text-body inset-ring inset-ring-control-edge outline-accent-solid placeholder:text-tertiary-foreground data-disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 pointer-coarse:text-prose"
        />
        <BaseAutocomplete.Portal>
          <BaseAutocomplete.Positioner sideOffset={POPUP_OFFSET.list} className="z-50 outline-none">
            <BaseAutocomplete.Popup className="max-h-available min-w-anchor overflow-y-auto overscroll-contain rounded-lg bg-surface p-1 shadow-popover outline-none transition-popup data-empty:hidden">
              <BaseAutocomplete.List>
                {(suggestion: string) => (
                  <BaseAutocomplete.Item key={suggestion} value={suggestion} className={MENU_ROW}>
                    {suggestion}
                  </BaseAutocomplete.Item>
                )}
              </BaseAutocomplete.List>
            </BaseAutocomplete.Popup>
          </BaseAutocomplete.Positioner>
        </BaseAutocomplete.Portal>
      </BaseAutocomplete.Root>
    </BaseField.Root>
  );
}
