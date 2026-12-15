import { HomeIcon } from "@/web/design-system/foundations/icons";
import { EmptyState } from "@/web/design-system/molecules/empty-state";
import { PageHeader } from "@/web/design-system/molecules/page-header";
import { Link } from "@/web/design-system/primitives/link";

/** The starting page of a new app: replace it with the first feature. */
export function HomePage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-12">
      <PageHeader title="Home" description="Your app starts here." />
      <EmptyState
        icon={HomeIcon}
        title="Nothing here yet"
        description="Add a feature in src/web/features and its page in src/web/routes."
        action={
          import.meta.env.DEV ? (
            <Link to="/design-system" variant="more">
              Open the design system
            </Link>
          ) : undefined
        }
      />
    </main>
  );
}
