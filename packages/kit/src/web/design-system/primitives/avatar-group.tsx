import { cn } from "../foundations/cn";
import { formatNumber } from "../foundations/format-number";
import { AVATAR_SIZES, Avatar } from "./avatar";
import type { AvatarSize } from "./avatar";

type Person = { id: string; name: string; src?: string };

type AvatarGroupProps = {
  people: ReadonlyArray<Person>;
  /** How many faces show before a "+N" count. */
  max?: number;
  size?: AvatarSize;
  className?: string;
};

/** Overlapping avatars for the people on something, with a count of the rest. */
export function AvatarGroup({ people, max = 4, size = "default", className }: AvatarGroupProps) {
  const shown = people.slice(0, max);
  const hiddenCount = people.length - shown.length;
  return (
    <div className={cn("flex items-center -space-x-1.5", className)}>
      {shown.map((person) => (
        <Avatar key={person.id} name={person.name} src={person.src} size={size} variant="stacked" />
      ))}
      {hiddenCount > 0 && (
        <span
          role="img"
          aria-label={`${formatNumber(hiddenCount)} more`}
          className={cn(
            "inline-flex items-center justify-center rounded-full bg-fill font-medium text-secondary-foreground tabular-nums ring-2 ring-page",
            AVATAR_SIZES[size],
          )}
        >
          +{formatNumber(hiddenCount)}
        </span>
      )}
    </div>
  );
}
