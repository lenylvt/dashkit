import { adminClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

/** Better Auth on the same origin (/api/auth): sign in, sign out, session, and the admin actions. */
export const authClient = createAuthClient({ plugins: [adminClient()] });
