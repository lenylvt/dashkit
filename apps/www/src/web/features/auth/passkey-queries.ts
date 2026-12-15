import { queryOptions } from "@tanstack/react-query";

import { authClient } from "@/web/lib/auth";

/** The passkeys of the signed-in person, newest first. */
export const passkeysQuery = queryOptions({
  queryKey: ["passkeys"],
  queryFn: async () => {
    const { data, error } = await authClient.passkey.listUserPasskeys();
    if (error) {
      throw new Error(error.message ?? "Couldn’t load your passkeys.");
    }
    return data.toSorted(
      (first, second) => (second.createdAt?.getTime() ?? 0) - (first.createdAt?.getTime() ?? 0),
    );
  },
});

export type Passkey = Awaited<ReturnType<NonNullable<typeof passkeysQuery.queryFn>>>[number];
