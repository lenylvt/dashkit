import { useDirection } from "@base-ui/react/direction-provider";
import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import { createContext, use } from "react";
import type { ComponentProps, ReactElement, ReactNode } from "react";

import { cn } from "../foundations/cn";

type Side = "start" | "end";

const SideContext = createContext<Side>("end");

type RootProps = Omit<ComponentProps<typeof BaseDrawer.Root>, "swipeDirection"> & {
  /** end (default): details and settings. start: navigation, on the side where reading begins. */
  side?: Side;
};

function Root({ side = "end", ...props }: RootProps) {
  // The panel swipes away toward the edge it sits on, which RTL mirrors.
  const isRtl = useDirection() === "rtl";
  const isRight = side === "end" ? !isRtl : isRtl;
  return (
    <SideContext value={side}>
      <BaseDrawer.Root swipeDirection={isRight ? "right" : "left"} {...props} />
    </SideContext>
  );
}

/** The control that opens the drawer: a Button. */
function Trigger({ children }: { children: ReactElement }) {
  return <BaseDrawer.Trigger render={children} />;
}

const PADDING = { default: "items-start gap-4 p-6", none: "" } as const;

type PopupProps = {
  /** none for content that brings its own padding, such as a Sidebar. */
  padding?: keyof typeof PADDING;
  children: ReactNode;
};

/** The panel, sliding in from its edge; swiping it back toward that edge closes it. */
function Popup({ padding = "default", children }: PopupProps) {
  const side = use(SideContext);
  return (
    <BaseDrawer.Portal>
      <BaseDrawer.Backdrop className="fixed inset-0 z-40 bg-scrim transition-backdrop" />
      <BaseDrawer.Viewport
        className={cn(
          "fixed inset-0 z-50 flex p-2",
          side === "end" ? "justify-end" : "justify-start",
        )}
      >
        <BaseDrawer.Popup
          className={cn(
            "flex size-full max-w-sm touch-pan-y flex-col overflow-y-auto overscroll-contain rounded-xl bg-surface shadow-popover outline-none transition-panel",
            PADDING[padding],
          )}
        >
          {children}
        </BaseDrawer.Popup>
      </BaseDrawer.Viewport>
    </BaseDrawer.Portal>
  );
}

type TitleProps = {
  /** hidden: named for screen readers only, when the content says it already (a navigation). */
  visibility?: "visible" | "hidden";
  children: ReactNode;
};

function Title({ visibility = "visible", children }: TitleProps) {
  return (
    <BaseDrawer.Title
      className={cn(
        "text-title font-semibold break-words text-balance",
        visibility === "hidden" && "sr-only",
      )}
    >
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

/** Wraps a Button that closes the drawer. */
function Close({ children }: { children: ReactElement }) {
  return <BaseDrawer.Close render={children} />;
}

/**
 * A side panel for details or settings while the page stays in view (side="end"), or the app's
 * navigation on small screens (side="start", used by AppShell). Assemble Drawer.Root >
 * Drawer.Trigger + Drawer.Popup > Drawer.Title, Drawer.Description, content, Drawer.Close. For a
 * focused task that blocks the page, use Dialog.
 */
export const Drawer = { Root, Trigger, Popup, Title, Description, Close };
