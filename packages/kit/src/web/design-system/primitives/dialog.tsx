import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import type { ComponentProps, ReactElement, ReactNode } from "react";

function Root(props: ComponentProps<typeof BaseDialog.Root>) {
  return <BaseDialog.Root {...props} />;
}

/** The control that opens the dialog: a Button. */
function Trigger({ children }: { children: ReactElement }) {
  return <BaseDialog.Trigger render={children} />;
}

type PopupProps = {
  children: ReactNode;
  /** Where focus lands on open: a ref to a field, or false to keep it on the dialog. The first control by default. */
  initialFocus?: ComponentProps<typeof BaseDialog.Popup>["initialFocus"];
};

/**
 * The dialog surface over a scrim, centered clear of notches, with the page behind it inert. A
 * dialog taller than the screen scrolls inside its panel.
 */
function Popup({ children, initialFocus }: PopupProps) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className="fixed inset-0 z-40 bg-scrim transition-backdrop" />
      <BaseDialog.Popup // Centered with margins, not translate: reduced motion resets translate during the transition.
        initialFocus={initialFocus}
        // h-fit never grows past the insets, so a long dialog scrolls instead of leaving the screen.
        className="fixed inset-dialog z-50 overscroll-none m-auto flex h-fit max-w-md flex-col gap-4 overflow-y-auto rounded-xl bg-surface p-6 shadow-popover outline-none transition-dialog"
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
