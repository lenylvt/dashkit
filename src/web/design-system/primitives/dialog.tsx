import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import type { ComponentProps, ReactElement, ReactNode } from "react";

function Root(props: ComponentProps<typeof BaseDialog.Root>) {
  return <BaseDialog.Root {...props} />;
}

/** The control that opens the dialog: a Button. */
function Trigger({ children }: { children: ReactElement }) {
  return <BaseDialog.Trigger render={children} />;
}

/** The dialog surface over a scrim, centered, with the page behind it inert. */
function Popup({ children }: { children: ReactNode }) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className="fixed inset-0 z-40 bg-scrim transition-backdrop" />
      <BaseDialog.Popup // Centered with margins, not translate: reduced motion resets translate during the transition.
        className="fixed inset-4 z-50 m-auto flex h-fit max-w-md flex-col gap-4 overflow-y-auto rounded-xl bg-surface p-6 shadow-popover outline-none transition-dialog"
      >
        {children}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  );
}

function Title({ children }: { children: ReactNode }) {
  return (
    <BaseDialog.Title className="text-title font-semibold break-words text-balance">
      {children}
    </BaseDialog.Title>
  );
}

function Description({ children }: { children: ReactNode }) {
  return (
    <BaseDialog.Description className="-mt-2 text-body text-secondary-foreground break-words text-pretty">
      {children}
    </BaseDialog.Description>
  );
}

/** The row of actions at the bottom: secondary first, the main action last. */
function Footer({ children }: { children: ReactNode }) {
  return <div className="mt-2 flex flex-wrap justify-end gap-2">{children}</div>;
}

/** Wraps a Button that closes the dialog without acting. */
function Close({ children }: { children: ReactElement }) {
  return <BaseDialog.Close render={children} />;
}

/**
 * A focused task over the page. Assemble Dialog.Root > Dialog.Trigger + Dialog.Popup > Dialog.Title,
 * Dialog.Description, content, Dialog.Footer with Dialog.Close. Prefer undo to a confirm dialog;
 * use Drawer for a side panel that keeps the page in view.
 */
export const Dialog = { Root, Trigger, Popup, Title, Description, Footer, Close };
