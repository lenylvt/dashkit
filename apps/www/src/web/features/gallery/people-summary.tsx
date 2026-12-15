import { AvatarGroup } from "@/web/design-system/primitives/avatar-group";
import { Skeleton } from "@/web/design-system/primitives/skeleton";

const PEOPLE = [
  { id: "1", name: "Ada Lovelace" },
  { id: "2", name: "Grace Hopper" },
  { id: "3", name: "Alan Turing" },
  { id: "4", name: "Katherine Johnson" },
  { id: "5", name: "Linus Torvalds" },
  { id: "6", name: "Margaret Hamilton" },
];

/** The filled state: who works on the project. */
export function PeopleSummary() {
  return (
    <div className="flex items-center gap-3">
      <AvatarGroup people={PEOPLE} />
      <p className="text-body text-secondary-foreground text-pretty">6 people on this project</p>
    </div>
  );
}

/** The same row in skeletons, the width of the avatars and of the sentence, so nothing shifts. */
export function PeopleSummarySkeleton() {
  return (
    <div className="flex items-center gap-3">
      <Skeleton shape="block" className="h-8 w-34" />
      <Skeleton className="w-40" />
    </div>
  );
}
