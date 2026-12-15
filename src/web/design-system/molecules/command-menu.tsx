import { Autocomplete } from "@base-ui/react/autocomplete";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { useState } from "react";
import type { ComponentProps, ReactNode } from "react";

import { ArrowDownIcon, ArrowUpIcon, EnterIcon } from "../foundations/icons";
import { MENU_GROUP_LABEL, MENU_ROW } from "../foundations/menu-row";

import { Icon } from "../primitives/icon";
import type { IconGlyph } from "../primitives/icon";
import { Kbd } from "../primitives/kbd";
import { Shortcut } from "../primitives/shortcut";

type Hotkey = ComponentProps<typeof Shortcut>["hotkey"];

/** One command of the menu: what it is called, what it runs, and its shortcut outside the menu. */
export type Command = {
  id: string;
  label: string;
  icon?: IconGlyph;
  /** The shortcut that runs it outside the menu, such as ["G", "I"]. */
  hotkey?: Hotkey;
  /** A short value on the right, such as a count or an issue number. */
  detail?: string;
  run: () => void;
};

/** A titled group of commands, such as "Navigation". */
export type CommandGroup = { label: string; commands: ReadonlyArray<Command> };

type CommandMenuProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: ReadonlyArray<CommandGroup>;
  /** Placeholder of the search field, such as "Search or jump to…". */
  placeholder?: string;
  /** Left side of the footer, such as the app's mark. */
  footerStart?: ReactNode;
};

/*
 * Built on Base UI directly rather than on the Dialog primitive: the menu is opened all day, so it
 * appears at once and only fades out, and its list needs the autocomplete's keyboard handling.
 */

/**
 * The ⌘K menu: every command of the app, searchable, run with Enter or a click. Open it from the
 * "command-menu.open" app hotkey and fill it from the same catalog as the shortcuts.
 */
export function CommandMenu({
  open,
  onOpenChange,
  groups,
  placeholder = "Search for a command…",
  footerStart,
}: CommandMenuProps) {
  const [query, setQuery] = useState("");
  const items = groups.map((group) => ({ value: group.label, items: group.commands }));
  const run = (command: Command) => {
    setQuery("");
    onOpenChange(false);
    command.run();
  };
  return (
    <BaseDialog.Root
      open={open}
      onOpenChange={(nextOpen, details) => {
        // Escape steps back first: it clears the search, then closes the menu.
        if (!nextOpen && details.reason === "escape-key" && query !== "") {
          details.cancel();
          setQuery("");
          return;
        }
        if (!nextOpen) {
          setQuery("");
        }
        onOpenChange(nextOpen);
      }}
    >
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="fixed inset-0 z-40 bg-scrim transition-instant-in" />
        <BaseDialog.Popup
          aria-label="Command menu"
          className="fixed inset-x-4 top-24 z-50 mx-auto flex max-w-xl flex-col overflow-hidden rounded-xl bg-surface shadow-popover outline-none transition-instant-in"
        >
          <Autocomplete.Root
            items={items}
            value={query}
            onValueChange={setQuery}
            inline
            open
            autoHighlight="always"
            keepHighlight
            itemToStringValue={(command: Command) => command.label}
          >
            {/* Concentric: the field's radius plus the padding around it equals the menu's. */}
            <div className="p-1">
              <Autocomplete.Input
                aria-label="Search commands"
                placeholder={placeholder}
                // Taller than a control: it is the menu's one field, and it always holds focus.
                className="h-hit w-full rounded-lg bg-page px-3.5 text-subtitle text-primary-foreground inset-ring inset-ring-control-edge outline-accent-solid placeholder:text-tertiary-foreground focus-visible:outline-2 focus-visible:-outline-offset-1 pointer-coarse:text-prose"
              />
            </div>
            <Autocomplete.Empty className="px-4 py-10 text-center text-body text-secondary-foreground empty:hidden">
              No command matches. Try another word, such as “go” or “show”.
            </Autocomplete.Empty>
            <Autocomplete.List className="max-h-96 scroll-py-1 overflow-y-auto overscroll-contain px-1 pb-1 empty:hidden">
              {(group: (typeof items)[number]) => (
                <Autocomplete.Group key={group.value} items={group.items}>
                  <Autocomplete.GroupLabel className={MENU_GROUP_LABEL}>
                    {group.value}
                  </Autocomplete.GroupLabel>
                  <Autocomplete.Collection>
                    {(command: Command) => (
                      <Autocomplete.Item
                        key={command.id}
                        value={command}
                        onClick={() => run(command)}
                        className={MENU_ROW}
                      >
                        {command.icon && (
                          <Icon icon={command.icon} className="text-secondary-foreground" />
                        )}
                        <span title={command.label} className="min-w-0 flex-1 truncate">
                          {command.label}
                        </span>
                        {command.detail && <Kbd>{command.detail}</Kbd>}
                        {command.hotkey && <Shortcut hotkey={command.hotkey} />}
                      </Autocomplete.Item>
                    )}
                  </Autocomplete.Collection>
                </Autocomplete.Group>
              )}
            </Autocomplete.List>
          </Autocomplete.Root>
          {/* Keyboard hints; touch screens have no keyboard to hint at. */}
          <footer className="flex items-center gap-4 bg-page px-3.5 py-2 text-caption text-secondary-foreground shadow-border select-none pointer-coarse:hidden">
            <span className="flex min-w-0 flex-1 items-center">{footerStart}</span>
            <span className="hidden items-center gap-1 sm:flex">
              <Kbd>
                <Icon icon={ArrowUpIcon} label="Up arrow" size="small" />
              </Kbd>
              <Kbd>
                <Icon icon={ArrowDownIcon} label="Down arrow" size="small" />
              </Kbd>{" "}
              to navigate
            </span>
            <span className="flex items-center gap-1">
              <Kbd>
                <Icon icon={EnterIcon} label="Enter" size="small" />
              </Kbd>{" "}
              to select
            </span>
            <span className="flex items-center gap-1">
              <Kbd>Esc</Kbd> to close
            </span>
          </footer>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
