import { useId } from "react";
import type { ReactNode } from "react";

import { Card } from "../primitives/card";
import { Reveal } from "../primitives/reveal";
import { Skeleton } from "../primitives/skeleton";

type SectionProps = {
  title: string;
  /** What these settings change, in one sentence. */
  description?: string;
  /** SettingsSection.Row, one per setting. */
  children: ReactNode;
  /** Rows that come from the server: skeleton rows until they arrive, then the reveal. */
  loading?: { isLoading: boolean; label: string };
};

function RowSkeleton() {
  return (
    <div className="flex flex-col gap-1.5 px-4 py-3.5">
      <Skeleton shape="text" className="w-32" />
      <Skeleton shape="text" className="w-56 max-w-full" />
    </div>
  );
}

/** A group of settings under a heading, its rows in one card, divided by hairlines. */
function Section({ title, description, children, loading }: SectionProps) {
  const titleId = useId();
  const rows = <div className="flex flex-col divide-y divide-divider">{children}</div>;
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 id={titleId} className="text-subtitle font-semibold text-balance">
          {title}
        </h2>
        {description !== undefined && (
          <p className="text-body break-words text-secondary-foreground text-pretty">
            {description}
          </p>
        )}
      </div>
      <Card.Root>
        {loading === undefined ? (
          <Card.Panel padding="none">{rows}</Card.Panel>
        ) : (
          <Card.Panel padding="none" resize="animate">
            <Reveal isLoading={loading.isLoading} label={loading.label} skeleton={<RowSkeleton />}>
              {rows}
            </Reveal>
          </Card.Panel>
        )}
      </Card.Root>
    </section>
  );
}

type RowProps = {
  /** The setting's name, as its control's label repeats it for screen readers. */
  label: string;
  /** What it does or what changes. */
  description?: string;
  /**
   * The control at the end, named with the same label and its own label hidden: Switch
   * layout="control", Select labelVisibility="hidden", or a Button that says what it does.
   */
  control: ReactNode;
};

/** One setting: its name and description at the start, its control at the end; stacked on phones. */
function Row({ label, description, control }: RowProps) {
  return (
    <div className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-body font-medium break-words">{label}</span>
        {description !== undefined && (
          <span className="text-caption break-words text-secondary-foreground text-pretty">
            {description}
          </span>
        )}
      </div>
      <div className="flex shrink-0 sm:max-w-64 sm:min-w-40 sm:justify-end">{control}</div>
    </div>
  );
}

/**
 * Every settings page looks the same: SettingsSection.Root (a heading and a card) > SettingsSection.Row
 * (name and description, control at the end). Settings apply at once, so there is no Save button.
 */
export const SettingsSection = { Root: Section, Row };
