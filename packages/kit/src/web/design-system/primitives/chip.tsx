import { Button as BaseButton } from "@base-ui/react/button";

import { CHIP, CHIP_REMOVE } from "../foundations/chip";
import { cn } from "../foundations/cn";
import { CloseIcon } from "../foundations/icons";
import { Icon } from "./icon";

type ChipProps = {
  /** What the chip holds ("Status: Draft"). */
  children: string;
  /** Removes it; the × says what it removes ("Remove Status: Draft"). */
  onRemove: () => void;
  className?: string;
};

/**
 * A removable pill: an active filter under a FilterBar, a value that can be taken back. For a
 * status that cannot be removed, use Badge; for tags typed into a field, TagInput.
 */
export function Chip({ children, onRemove, className }: ChipProps) {
  return (
    <span className={cn(CHIP, className)}>
      <span title={children} className="min-w-0 truncate">
        {children}
      </span>
      <BaseButton aria-label={`Remove ${children}`} onClick={onRemove} className={CHIP_REMOVE}>
        <Icon icon={CloseIcon} size="small" />
      </BaseButton>
    </span>
  );
}
