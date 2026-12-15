import { useAppHotkeys, useHotkey, useHotkeys } from "@tanstack/react-hotkeys";
import { useNavigate } from "@tanstack/react-router";

import { CommandMenu } from "@/web/design-system/molecules/command-menu";
import type { CommandGroup } from "@/web/design-system/molecules/command-menu";
import { useCommandMenu } from "@/web/design-system/molecules/command-menu-provider";

import { useNavigation } from "../navigation/use-navigation";
import { usePageCommandGroups } from "./page-commands";

type DashKitCommandMenuProps = {
  /** App-wide commands that are not a page, such as "Sign out". */
  commands?: ReadonlyArray<CommandGroup>;
};

/**
 * The ⌘K menu, filled from the routes: a "Go to" command per page with its "G then <letter>"
 * shortcut, each page's actions, the commands of the page on screen, then the app's own.
 * Mount once, in the root route.
 */
export function DashKitCommandMenu({ commands = [] }: DashKitCommandMenuProps) {
  const { isOpen, setIsOpen, toggle } = useCommandMenu();
  const appHotkeys = useAppHotkeys();
  const navigate = useNavigate();
  const { sections, footerSections } = useNavigation();
  const pageGroups = usePageCommandGroups();
  const items = [...sections, ...footerSections].flatMap((section) => section.items);

  useHotkey(appHotkeys["command-menu.open"], toggle);
  useHotkeys(
    items.flatMap((item) =>
      item.hotkey
        ? [{ hotkey: ["G", item.hotkey], callback: () => void navigate({ to: item.path }) }]
        : [],
    ),
  );

  const groups: ReadonlyArray<CommandGroup> = [
    {
      label: "Go to",
      commands: items.map((item) => ({
        id: `go:${item.path}`,
        label: item.label,
        icon: item.icon,
        hotkey: item.hotkey ? ["G", item.hotkey] : undefined,
        run: () => void navigate({ to: item.path }),
      })),
    },
    {
      label: "Actions",
      commands: items.flatMap((item) =>
        item.actions.map((action) => ({
          id: `action:${item.path}:${action.id}`,
          label: action.label,
          icon: action.icon,
          run: () => void navigate({ to: item.path, search: action.search }),
        })),
      ),
    },
    ...pageGroups,
    ...commands,
  ];

  return (
    <CommandMenu
      open={isOpen}
      onOpenChange={setIsOpen}
      placeholder="Search or jump to…"
      groups={groups.filter((group) => group.commands.length > 0)}
    />
  );
}
