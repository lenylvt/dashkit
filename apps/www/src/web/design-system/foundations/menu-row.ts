/**
 * One look for every row in a list popup (Menu, ContextMenu, Select, Combobox, Autocomplete,
 * CommandMenu), so they line up with their trigger and with each other. The highlighted row uses
 * the selected fill, a clear step above hover, since it is where the keyboard is.
 */
export const MENU_ROW =
  "flex h-control cursor-default items-center gap-2 rounded-md px-2.5 text-body text-primary-foreground outline-none select-none data-highlighted:bg-selected data-disabled:opacity-50";

/** The sentence-case name above a group of rows. */
export const MENU_GROUP_LABEL =
  "px-2.5 pt-2 pb-1 text-caption text-tertiary-foreground select-none";
