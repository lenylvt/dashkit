import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";

import { ACCENTS } from "../foundations/accent";
import type { Accent } from "../foundations/accent";
import { cn } from "../foundations/cn";
import { CheckIcon } from "../foundations/icons";
import { Icon } from "./icon";

const ACCENT_NAMES: Record<Accent, string> = {
  blue: "Blue",
  indigo: "Indigo",
  teal: "Teal",
  green: "Green",
  orange: "Orange",
  rose: "Rose",
  graphite: "Graphite",
};

type AccentPickerProps = {
  /** Names the group for screen readers, such as "Accent colour". */
  label: string;
  value: Accent;
  onValueChange: (value: Accent) => void;
  className?: string;
};

/**
 * Picks the brand accent from foundations/accent.ts as a row of colour swatches; each swatch
 * carries its own data-accent, so it shows that accent whatever the page uses. Its name is the
 * swatch's label and tooltip, so colour is never the only signal.
 */
export function AccentPicker({ label, value, onValueChange, className }: AccentPickerProps) {
  return (
    <BaseRadioGroup
      aria-label={label}
      value={value}
      onValueChange={(next) => {
        const picked = ACCENTS.find((accent) => accent === next);
        if (picked) {
          onValueChange(picked);
        }
      }}
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      {ACCENTS.map((accent) => (
        <Radio.Root
          key={accent}
          value={accent}
          aria-label={ACCENT_NAMES[accent]}
          title={ACCENT_NAMES[accent]}
          data-accent={accent}
          className="relative flex size-6 items-center justify-center rounded-full bg-accent-solid text-on-accent shadow-hairline outline-accent-solid select-none hit-area pressable focus-visible:outline-2 focus-visible:outline-offset-2 after:absolute after:-inset-1 pointer-coarse:after:-inset-2.5"
        >
          <Radio.Indicator className="flex transition-[scale,opacity] duration-(--duration-fast) ease-out data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:data-ending-style:scale-50 motion-safe:data-starting-style:scale-50">
            <Icon icon={CheckIcon} size="small" />
          </Radio.Indicator>
        </Radio.Root>
      ))}
    </BaseRadioGroup>
  );
}
