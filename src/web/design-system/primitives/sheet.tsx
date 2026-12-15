import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import type { ComponentProps, ReactElement, ReactNode } from "react";

const STOPS = {
  /** Opens to its content, up to the full height. */
  full: [1],
  /** Opens at half the screen; drag up for the full height. */
  "half-full": [0.5, 1],
} as const;

type RootProps = Omit<ComponentProps<typeof BaseDrawer.Root>, "swipeDirection" | "snapPoints"> & {
  stops?: keyof typeof STOPS;
};

function Root({ stops = "full", ...props }: RootProps) {
  return <BaseDrawer.Root swipeDirection="down" snapPoints={[...STOPS[stops]]} {...props} />;
}

/** The control that opens the sheet: a Button. */
function Trigger({ children }: { children: ReactElement }) {
  return <BaseDrawer.Trigger render={children} />;
}

/** The sheet: a grab bar, then the title, then its content, which scrolls inside. */
function Popup({ children }: { children: ReactNode }) {
  return (
    <BaseDrawer.Portal>
      <BaseDrawer.Backdrop className="fixed inset-0 z-40 bg-scrim transition-backdrop" />
      <BaseDrawer.Viewport className="fixed inset-0 z-50 flex touch-none items-end justify-center">
        <BaseDrawer.Popup className="flex max-h-sheet w-full max-w-lg flex-col rounded-t-xl bg-surface shadow-popover outline-none transition-sheet">
          {/* The grab bar says it can be dragged; the swipe itself works anywhere on the sheet. */}
          <div aria-hidden className="flex shrink-0 justify-center pt-2 pb-1">
            <span className="h-1 w-10 rounded-full bg-control-off" />
          </div>
          <BaseDrawer.Content className="flex min-h-0 flex-1 touch-auto flex-col gap-4 overflow-y-auto overscroll-contain px-6 pt-2 pb-6">
            {children}
          </BaseDrawer.Content>
        </BaseDrawer.Popup>
      </BaseDrawer.Viewport>
    </BaseDrawer.Portal>
  );
}

function Title({ children }: { children: ReactNode }) {
  return (
    <BaseDrawer.Title className="text-title font-semibold break-words text-balance">
      {children}
    </BaseDrawer.Title>
  );
}

function Description({ children }: { children: ReactNode }) {
  return (
    <BaseDrawer.Description className="-mt-2 text-body text-secondary-foreground break-words text-pretty">
      {children}
    </BaseDrawer.Description>
  );
}

/** Wraps a Button that closes the sheet. */
function Close({ children }: { children: ReactElement }) {
  return <BaseDrawer.Close render={children} />;
}

/**
 * A panel that rises from the bottom on phones, dragged between its stops or down to close.
 * Assemble Sheet.Root > Sheet.Trigger + Sheet.Popup > Sheet.Title, Sheet.Description, content,
 * Sheet.Close. On wide screens, prefer Drawer (side panel) or Dialog (focused task).
 */
export const Sheet = { Root, Trigger, Popup, Title, Description, Close };
