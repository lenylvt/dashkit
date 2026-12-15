import { Avatar as BaseAvatar } from "@base-ui/react/avatar";

import { cn } from "../foundations/cn";

/** Sizes shared with AvatarGroup's "+N" count, so it always matches the faces. */
export const AVATAR_SIZES = {
  default: "size-8 text-micro",
  large: "size-10 text-caption",
} as const;

/** The size of an avatar: default (32px) or large (40px). */
export type AvatarSize = keyof typeof AVATAR_SIZES;

const VARIANTS = {
  default: "",
  // In a stack, a ring of the page color separates overlapping faces.
  stacked: "ring-2 ring-page",
} as const;

type AvatarProps = {
  /** The person's name: read by screen readers and used for the initials. */
  name: string;
  src?: string;
  size?: AvatarSize;
  variant?: keyof typeof VARIANTS;
  className?: string;
};

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

/** A person's picture, or their initials until it loads or when there is none. */
export function Avatar({
  name,
  src,
  size = "default",
  variant = "default",
  className,
}: AvatarProps) {
  return (
    <BaseAvatar.Root
      role="img"
      aria-label={name}
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-fill font-medium text-secondary-foreground outline -outline-offset-1 outline-image-outline select-none",
        AVATAR_SIZES[size],
        VARIANTS[variant],
        className,
      )}
    >
      {src && <BaseAvatar.Image src={src} alt="" className="size-full object-cover" />}
      <BaseAvatar.Fallback aria-hidden>{initialsOf(name)}</BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
}
