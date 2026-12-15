import { Combobox as BaseCombobox } from "@base-ui/react/combobox";

import { CheckIcon } from "../foundations/icons";
import { MENU_ROW } from "../foundations/menu-row";
import { POPUP_OFFSET } from "../foundations/popup-offset";
import { Icon } from "./icon";

/** One choice of a Combobox or TagInput: the stored value and its visible label. */
export type ComboboxOption<T extends string> = { value: T; label: string };

/**
 * The filtered list under a Combobox or a TagInput, so both show their options the same way.
 * Internal to those two.
 */
export function ComboboxPopup<T extends string>({ emptyLabel }: { emptyLabel: string }) {
  return (
    <BaseCombobox.Portal>
      <BaseCombobox.Positioner sideOffset={POPUP_OFFSET.list} className="z-50 outline-none">
        <BaseCombobox.Popup className="max-h-available min-w-anchor overflow-y-auto overscroll-contain rounded-lg bg-surface p-1 shadow-popover outline-none transition-popup">
          <BaseCombobox.Empty className="px-2.5 py-2 text-body text-secondary-foreground empty:hidden">
            {emptyLabel}
          </BaseCombobox.Empty>
          <BaseCombobox.List>
            {(option: ComboboxOption<T>) => (
              <BaseCombobox.Item key={option.value} value={option} className={MENU_ROW}>
                <span title={option.label} className="min-w-0 flex-1 truncate">
                  {option.label}
                </span>
                <BaseCombobox.ItemIndicator className="flex text-accent-text">
                  <Icon icon={CheckIcon} />
                </BaseCombobox.ItemIndicator>
              </BaseCombobox.Item>
            )}
          </BaseCombobox.List>
        </BaseCombobox.Popup>
      </BaseCombobox.Positioner>
    </BaseCombobox.Portal>
  );
}
