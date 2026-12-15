import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";

import type { CommandGroup } from "../design-system/molecules/command-menu";
import {
  GridIcon,
  MoonIcon,
  SettingsIcon,
  SunIcon,
  UserIcon,
} from "../design-system/foundations/icons";
import { setThemePreference, useThemePreference } from "../design-system/foundations/theme";
import { DashKitCommandMenu } from "../dashkit/commands/dashkit-command-menu";
import { sessionQuery, useSignOut } from "../features/auth";
import { THEME_OPTIONS } from "../features/settings";

const THEME_ICONS = { system: SettingsIcon, light: SunIcon, dark: MoonIcon } as const;

/**
 * The app's one command menu, mounted in the root route so ⌘K works on every page. Pages and their
 * actions come from the routes; this adds what belongs to no page.
 */
export function AppCommandMenu() {
  const navigate = useNavigate();
  const themePreference = useThemePreference();
  const signOut = useSignOut();
  const session = useQuery(sessionQuery).data;

  const appearance: CommandGroup = {
    label: "Appearance",
    commands: THEME_OPTIONS.filter((option) => option.value !== themePreference).map((option) => ({
      id: `theme:${option.value}`,
      label: `Theme: ${option.label}`,
      icon: THEME_ICONS[option.value],
      run: () => setThemePreference(option.value),
    })),
  };

  const develop: CommandGroup = {
    label: "Develop",
    commands: [
      {
        id: "develop:design-system",
        label: "Open the design system",
        icon: GridIcon,
        run: () => void navigate({ to: "/design-system" }),
      },
    ],
  };

  const account: CommandGroup = {
    label: "Account",
    commands: session
      ? [{ id: "account:sign-out", label: "Sign out", icon: UserIcon, run: () => void signOut() }]
      : [],
  };

  return (
    <DashKitCommandMenu
      commands={import.meta.env.DEV ? [appearance, account, develop] : [appearance, account]}
    />
  );
}
