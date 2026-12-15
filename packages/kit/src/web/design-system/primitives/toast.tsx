import { Toast as BaseToast } from "@base-ui/react/toast";
import type { ReactNode } from "react";

import { cn } from "../foundations/cn";
import { AlertIcon, CloseIcon, InfoIcon, SuccessIcon } from "../foundations/icons";
import { Icon } from "./icon";

const TYPE_ICONS = { info: InfoIcon, success: SuccessIcon, error: AlertIcon } as const;

const TYPE_COLORS = {
  info: "text-tertiary-foreground",
  success: "text-success-text",
  error: "text-danger-text",
} as const;

type ToastType = keyof typeof TYPE_ICONS;

function toToastType(type: string | undefined) {
  const known: ToastType = type === "success" || type === "error" ? type : "info";

  return known;
}

function ToastList() {
  const { toasts } = BaseToast.useToastManager();

  return toasts.map((toast) => {
    const type = toToastType(toast.type);

    return (
      <BaseToast.Root
        key={toast.id}
        toast={toast}
        className="overflow-hidden rounded-lg bg-surface shadow-popover transition-toast"
      >
        <BaseToast.Content className="flex items-start gap-3 py-3 ps-3.5 pe-2.5 transition-toast-content">
          {/* Each side element sits in a box the height of the title's line, so all three align. */}
          <span className={cn("flex h-5 shrink-0 items-center", TYPE_COLORS[type])}>
            <Icon icon={TYPE_ICONS[type]} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <BaseToast.Title className="text-body font-medium" />
            <BaseToast.Description className="text-caption text-secondary-foreground text-pretty" />
          </div>
          {toast.actionProps && (
            <BaseToast.Action className="-my-0.5 h-6 shrink-0 rounded-full px-2.5 text-caption font-medium text-accent-text select-none hit-area pressable hover:bg-hover" />
          )}
          <BaseToast.Close
            aria-label="Dismiss notification"
            className="-my-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-tertiary-foreground hit-area pressable hover:bg-hover hover:text-primary-foreground"
          >
            <Icon icon={CloseIcon} />
          </BaseToast.Close>
        </BaseToast.Content>
      </BaseToast.Root>
    );
  });
}

/**
 * Wraps the app once and renders the toasts: a stack at the bottom right, three at most, which fans
 * out on hover or focus; announced politely, errors urgently. Show one with useToast.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <BaseToast.Provider limit={3}>
      {children}
      <BaseToast.Portal>
        <BaseToast.Viewport className="fixed inset-x-4 bottom-above-floating z-50 mx-auto max-w-sm outline-none sm:inset-s-auto sm:inset-e-6 sm:bottom-6 sm:mx-0 sm:w-full">
          <ToastList />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}

/** How long a toast stays, in ms. */
const TOAST_TIMEOUT = { default: 5000, long: 8000 } as const;

type ToastOptions = {
  title: string;
  description?: string;
  type?: ToastType;
  /** One follow-up, such as "Undo" or "Retry". */
  action?: { label: string; onClick: () => void };
};

/** Shows the outcome of async work: "Invoice sent", or an error with a retry. */
export function useToast() {
  const manager = BaseToast.useToastManager();

  return {
    show: ({ title, description, type = "info", action }: ToastOptions) =>
      manager.add({
        title,
        description,
        type,
        priority: type === "error" ? "high" : "low",
        // An error or an Undo gets longer to read and reach; hover, focus and a hidden tab pause it.
        timeout: type === "error" || action ? TOAST_TIMEOUT.long : TOAST_TIMEOUT.default,
        actionProps: action ? { children: action.label, onClick: action.onClick } : undefined,
      }),
  };
}
