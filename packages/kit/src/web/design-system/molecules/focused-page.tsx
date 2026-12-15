import type { ReactNode } from "react";

import { BrandMark } from "../primitives/brand-mark";
import { Card } from "../primitives/card";
import type { IconGlyph } from "../primitives/icon";

type FocusedPageProps = {
  /** The product's mark. */
  icon: IconGlyph;
  /** The one task of the page, such as "Sign in to Acme". */
  title: string;
  /** One sentence on what happens next. */
  description?: string;
  /** The form. */
  children: ReactNode;
  /** A line under the card, such as a link to the other way in. */
  footer?: ReactNode;
};

/**
 * A page with one task and no navigation: sign in, create the first account, accept an invite.
 * The product's mark, a title, the form in a card, and one way out below it.
 */
export function FocusedPage({ icon, title, description, children, footer }: FocusedPageProps) {
  // Top-aligned, not centered: an error under a field grows the card downward, the title stays put.
  return (
    <main className="flex min-h-dvh flex-col items-center bg-page px-4 pt-16 pb-12 sm:pt-32">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex flex-col items-center gap-4 text-center">
          <BrandMark icon={icon} size="large" />
          <div className="flex flex-col gap-1">
            <h1 className="text-title font-semibold text-balance">{title}</h1>
            {description !== undefined && (
              <p className="text-body text-secondary-foreground text-pretty">{description}</p>
            )}
          </div>
        </div>
        <Card.Root>
          <Card.Panel>{children}</Card.Panel>
        </Card.Root>
        {footer !== undefined && (
          <p className="text-center text-body text-secondary-foreground text-pretty">{footer}</p>
        )}
      </div>
    </main>
  );
}
