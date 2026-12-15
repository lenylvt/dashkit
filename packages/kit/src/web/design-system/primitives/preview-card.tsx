import { PreviewCard as BasePreviewCard } from "@base-ui/react/preview-card";
import type { ComponentProps, ReactNode } from "react";

import { POPUP_OFFSET } from "../foundations/popup-offset";

function Root(props: ComponentProps<typeof BasePreviewCard.Root>) {
  return <BasePreviewCard.Root {...props} />;
}

type TriggerProps = { href: string; children: ReactNode };

/** The link whose destination the card previews; it still navigates on click. */
function Trigger({ href, children }: TriggerProps) {
  return (
    <BasePreviewCard.Trigger
      href={href}
      className="rounded-xs text-primary-foreground underline decoration-control-edge decoration-from-font underline-offset-2 hover:decoration-primary-foreground"
    >
      {children}
    </BasePreviewCard.Trigger>
  );
}

/** The card shown on hover or focus of the link, after a short delay. */
function Popup({ children }: { children: ReactNode }) {
  return (
    <BasePreviewCard.Portal>
      <BasePreviewCard.Positioner sideOffset={POPUP_OFFSET.panel} className="z-50">
        <BasePreviewCard.Popup className="flex w-72 flex-col gap-3 rounded-xl bg-surface p-4 shadow-popover outline-none transition-popup">
          {children}
        </BasePreviewCard.Popup>
      </BasePreviewCard.Positioner>
    </BasePreviewCard.Portal>
  );
}

/**
 * A preview of where a link goes (a profile, a page), on hover or focus. Assemble PreviewCard.Root
 * > PreviewCard.Trigger + PreviewCard.Popup. Nothing in it is needed to act: touch users never see it.
 */
export const PreviewCard = { Root, Trigger, Popup };
