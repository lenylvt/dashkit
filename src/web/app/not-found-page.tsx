import { SearchIcon } from "../design-system/foundations/icons";
import { EmptyState } from "../design-system/molecules/empty-state";
import { Link } from "../design-system/primitives/link";

/** Any address no route matches: says so and leads home, instead of the router's bare text. */
export function NotFoundPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4">
      <EmptyState
        icon={SearchIcon}
        title="Page not found"
        description="The address may be mistyped, or the page has moved."
        action={
          <Link to="/" variant="more">
            Go to home
          </Link>
        }
      />
    </main>
  );
}
