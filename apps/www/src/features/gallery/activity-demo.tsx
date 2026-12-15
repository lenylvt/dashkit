import { CheckIcon, EditIcon, SparklesIcon } from "@/web/design-system/foundations/icons";
import { Timeline } from "@/web/design-system/molecules/timeline";
import { Avatar } from "@/web/design-system/primitives/avatar";

// Fixed offsets from the first render, so the feed reads "minutes ago", "hours ago", "days ago".
const MINUTE_MS = 60_000;

/** A page's history, newest first. */
export function ActivityDemo({ now }: { now: number }) {
  return (
    <Timeline.Root label="Activity on Pricing">
      <Timeline.Item
        leading={<Avatar name="Ada Lovelace" />}
        title={
          <>
            <strong className="font-medium">Ada Lovelace</strong> commented
          </>
        }
        time={new Date(now - 4 * MINUTE_MS)}
      >
        <p className="text-body text-secondary-foreground text-pretty">
          The annual plan needs its savings next to the price.
        </p>
      </Timeline.Item>
      <Timeline.Item
        icon={EditIcon}
        title={
          <>
            <strong className="font-medium">Alan Turing</strong> edited the plans table
          </>
        }
        time={new Date(now - 3 * 60 * MINUTE_MS)}
      />
      <Timeline.Item
        icon={CheckIcon}
        title={
          <>
            <strong className="font-medium">Grace Hopper</strong> published the page
          </>
        }
        time={new Date(now - 26 * 60 * MINUTE_MS)}
      />
      <Timeline.Item
        icon={SparklesIcon}
        title="Page created from the Pricing template"
        time={new Date(now - 9 * 24 * 60 * MINUTE_MS)}
      />
    </Timeline.Root>
  );
}
