import type { AuthSession } from "./auth";

/** What every handler sees: the Worker's bindings and the request's session, if any. */
export type AppEnv = {
  Bindings: Env;
  Variables: {
    user: AuthSession["user"] | null;
    session: AuthSession["session"] | null;
  };
};

/** Behind requireUser: the person is known. */
export type SignedInEnv = {
  Bindings: Env;
  Variables: { user: AuthSession["user"]; session: AuthSession["session"] };
};
