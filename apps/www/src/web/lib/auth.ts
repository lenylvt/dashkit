import { passkeyClient } from "@better-auth/passkey/client";
import { adminClient, magicLinkClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

/** Better Auth on the same origin (/api/auth): sign-in links, passkeys, session, admin actions. */
export const authClient = createAuthClient({
  plugins: [adminClient(), magicLinkClient(), passkeyClient()],
});
