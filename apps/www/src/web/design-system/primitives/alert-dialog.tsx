import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import type { ComponentProps, ReactElement, ReactNode } from "react";

function Root(props: ComponentProps<typeof BaseAlertDialog.Root>) {
  return <BaseAlertDialog.Root {...props} />;
}

/** The control that asks: a danger Button. */
function Trigger({ children }: { children: ReactElement }) {
  return <BaseAlertDialog.Trigger render={children} />;
}

/** The question over a scrim; clicking outside does not dismiss it, an answer does. */
function Popup({ children }: { children: ReactNode }) {
  return (
    <BaseAlertDialog.Portal>
      <BaseAlertDialog.Backdrop className="fixed inset-0 z-40 bg-scrim transition-backdrop" />
      <BaseAlertDialog.Popup className="fixed inset-4 z-50 m-auto flex h-fit max-w-sm flex-col gap-4 rounded-xl bg-surface p-6 shadow-popover outline-none transition-dialog">
        {children}
      </BaseAlertDialog.Popup>
    </BaseAlertDialog.Portal>
  );
}

/** A question that names the action: "Delete this project?" */
function Title({ children }: { children: ReactNode }) {
  return (
    <BaseAlertDialog.Title className="text-title font-semibold break-words text-balance">
      {children}
    </BaseAlertDialog.Title>
  );
}

/** What will be lost, plainly: "Its 12 pages and their history are deleted for everyone." */
function Description({ children }: { children: ReactNode }) {
  return (
    <BaseAlertDialog.Description className="-mt-2 text-body text-secondary-foreground break-words text-pretty">
      {children}
    </BaseAlertDialog.Description>
  );
}

/** Cancel first, then the action, named the same as the trigger ("Delete project"). */
function Footer({ children }: { children: ReactNode }) {
  return <div className="mt-2 flex flex-wrap justify-end gap-2">{children}</div>;
}

/** Wraps a Button that answers and closes. */
function Close({ children }: { children: ReactElement }) {
  return <BaseAlertDialog.Close render={children} />;
}

/**
 * Confirms only what cannot be undone; everything else acts at once and offers Undo. Assemble
 * AlertDialog.Root > AlertDialog.Trigger + AlertDialog.Popup > AlertDialog.Title,
 * AlertDialog.Description, AlertDialog.Footer with two AlertDialog.Close.
 */
export const AlertDialog = { Root, Trigger, Popup, Title, Description, Footer, Close };
