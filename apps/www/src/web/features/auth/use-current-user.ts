import { useSuspenseQuery } from "@tanstack/react-query";

import { sessionQuery } from "./auth-queries";

/** The signed-in person, on pages behind sign-in (routes/_app), whose guard already loaded it. */
export function useCurrentUser() {
  const { data } = useSuspenseQuery(sessionQuery);
  if (!data) {
    throw new Error("useCurrentUser is for pages behind sign-in (routes/_app/)");
  }
  return data.user;
}
