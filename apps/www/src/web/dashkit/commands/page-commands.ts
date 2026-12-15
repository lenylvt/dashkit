import { useEffect, useId, useSyncExternalStore } from "react";

import type { CommandGroup } from "@/web/design-system/molecules/command-menu";

// One command menu per app, so one store: pages add their groups while they are mounted.
const groupsById = new Map<string, CommandGroup>();
const listeners = new Set<() => void>();
let snapshot: ReadonlyArray<CommandGroup> = [];

function publish() {
  snapshot = [...groupsById.values()];
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Adds a group of commands to the command menu while the calling page is mounted, such as
 * "Export invoices" on the invoices page. Each run closes over the page's latest state.
 */
export function usePageCommands(group: CommandGroup) {
  const id = useId();

  // The React Compiler keeps the group the same object until what it closes over changes.
  useEffect(() => {
    groupsById.set(id, group);
    publish();
    return () => {
      groupsById.delete(id);
      publish();
    };
  }, [id, group]);
}

/** The groups the mounted pages added, for the command menu. */
export function usePageCommandGroups() {
  return useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => snapshot,
  );
}
