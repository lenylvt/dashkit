import { createContext, use, useState } from "react";
import type { ReactNode } from "react";

type CommandMenuState = {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  toggle: () => void;
};

const CommandMenuContext = createContext<CommandMenuState | null>(null);

/** Holds whether the one app-wide command menu is open, so any screen can open it. Mount once. */
export function CommandMenuProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <CommandMenuContext value={{ isOpen, setIsOpen, toggle: () => setIsOpen((open) => !open) }}>
      {children}
    </CommandMenuContext>
  );
}

/** Opens, closes or toggles the app's command menu from anywhere under CommandMenuProvider. */
export function useCommandMenu() {
  const state = use(CommandMenuContext);
  if (!state) {
    throw new Error("useCommandMenu needs a CommandMenuProvider above it");
  }
  return state;
}
