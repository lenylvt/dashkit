import { useAppHotkeys, useHotkey } from "@tanstack/react-hotkeys";
import { useNavigate } from "@tanstack/react-router";

import { BellIcon, GridIcon } from "../design-system/foundations/icons";
import { CommandMenu } from "../design-system/molecules/command-menu";
import { useCommandMenu } from "../design-system/molecules/command-menu-provider";
import { useToast } from "../design-system/primitives/toast";

/**
 * The app's one command menu, mounted in the root route so ⌘K works on every page. Each command
 * reuses the hotkey of the same action from app-hotkeys.ts.
 */
export function AppCommandMenu() {
  const { isOpen, setIsOpen, toggle } = useCommandMenu();
  const appHotkeys = useAppHotkeys();
  const navigate = useNavigate();
  const toast = useToast();
  useHotkey(appHotkeys["command-menu.open"], toggle);
  useHotkey(appHotkeys["go.design-system"], () => void navigate({ to: "/design-system" }));

  return (
    <CommandMenu
      open={isOpen}
      onOpenChange={setIsOpen}
      placeholder="Search or jump to…"
      groups={[
        {
          label: "Navigation",
          commands: [
            {
              id: "go.design-system",
              label: "Go to the design system",
              icon: GridIcon,
              hotkey: appHotkeys["go.design-system"].hotkey ?? undefined,
              run: () => void navigate({ to: "/design-system" }),
            },
          ],
        },
        {
          label: "Actions",
          commands: [
            {
              id: "toast.show",
              label: "Show a notification",
              icon: BellIcon,
              run: () => toast.show({ title: "Hello from the command menu" }),
            },
          ],
        },
      ]}
    />
  );
}
