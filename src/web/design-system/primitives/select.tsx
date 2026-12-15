import { Select as BaseSelect } from "@base-ui/react/select";

import { cn } from "../foundations/cn";
import { FIELD_TRIGGER } from "../foundations/field-surface";
import { CheckIcon, ChevronDownIcon } from "../foundations/icons";
import { MENU_ROW } from "../foundations/menu-row";
import { POPUP_OFFSET } from "../foundations/popup-offset";
import { Icon } from "./icon";

/** One choice of a Select: the stored value and its visible label. */
export type SelectOption<T extends string> = { value: T; label: string };

type SelectProps<T extends string> = {
  /** The label above the trigger. */
  label: string;
  /** hidden: for screen readers only, where the row says it (a FilterBar, a SettingsRow). */
  labelVisibility?: "visible" | "hidden";
  options: ReadonlyArray<SelectOption<T>>;
  value: T | null;
  onValueChange: (value: T) => void;
  /** Shown until a value is picked, such as "Choose a plan". */
  placeholder?: string;
  /** The form field name, when the select is part of a form. */
  name?: string;
  className?: string;
};

/**
 * Picks one value from a short list (up to about 15). For a long or searchable list, use a
 * combobox; for two to five options visible at once, use SegmentedControl.
 */
export function Select<T extends string>({
  label,
  labelVisibility = "visible",
  options,
  value,
  onValueChange,
  placeholder,
  name,
  className,
}: SelectProps<T>) {
  return (
    <BaseSelect.Root
      items={options}
      value={value}
      name={name}
      onValueChange={(next) => {
        const picked = options.find((option) => option.value === next);
        if (picked) {
          onValueChange(picked.value);
        }
      }}
    >
      <div className={cn("flex flex-col gap-1.5", className)}>
        <BaseSelect.Label
          className={cn("text-body font-medium", labelVisibility === "hidden" && "sr-only")}
        >
          {label}
        </BaseSelect.Label>
        <BaseSelect.Trigger className={FIELD_TRIGGER}>
          <BaseSelect.Value
            className="truncate data-placeholder:text-tertiary-foreground"
            placeholder={placeholder}
          />
          <BaseSelect.Icon className="flex text-tertiary-foreground">
            <Icon icon={ChevronDownIcon} />
          </BaseSelect.Icon>
        </BaseSelect.Trigger>
      </div>
      <BaseSelect.Portal>
        <BaseSelect.Positioner
          sideOffset={POPUP_OFFSET.list}
          alignItemWithTrigger={false}
          className="z-50 outline-none"
        >
          <BaseSelect.Popup className="min-w-anchor rounded-lg bg-surface p-1 shadow-popover outline-none transition-popup">
            <BaseSelect.List className="max-h-available overflow-y-auto overscroll-contain">
              {options.map((option) => (
                <BaseSelect.Item key={option.value} value={option.value} className={MENU_ROW}>
                  <BaseSelect.ItemText title={option.label} className="min-w-0 flex-1 truncate">
                    {option.label}
                  </BaseSelect.ItemText>
                  <BaseSelect.ItemIndicator className="flex text-accent-text">
                    <Icon icon={CheckIcon} />
                  </BaseSelect.ItemIndicator>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
