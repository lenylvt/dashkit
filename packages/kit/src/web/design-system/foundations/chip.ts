/**
 * The one look of a removable pill: an active filter, a tag in a field. Shared by Chip and
 * TagInput, whose chips Base UI renders.
 */
export const CHIP =
  "inline-flex h-7 max-w-full min-w-0 shrink-0 items-center gap-1 rounded-full bg-fill ps-3 pe-1 text-caption font-medium text-primary-foreground select-none";

/** The × at the end of a chip; small, its hit area still 24px (44px on touch). */
export const CHIP_REMOVE =
  "flex size-5 shrink-0 items-center justify-center rounded-full text-secondary-foreground hit-area pressable hover:bg-hover hover:text-primary-foreground";
