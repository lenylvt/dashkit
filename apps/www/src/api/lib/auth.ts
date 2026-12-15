import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins";

import { account, rateLimit, session, user, verification } from "@/shared/db/tables/auth";

import { createDb } from "./db";

// Sign-up is for the owner only (OWNER_EMAIL), who becomes the admin; everyone after is invited.
const SIGN_UP_PATH = "/sign-up/email";

/**
 * Better Auth for one request, on the Worker's bindings (they only exist per request). Mounted at
 * /api/auth/*: email and password, sessions in D1, roles and invitations from the admin plugin.
 */
export function createAuth(env: Env, request: Request) {
  const db = createDb(env.DB);

  return betterAuth({
    baseURL: new URL(request.url).origin,
    basePath: "/api/auth",
    secret: env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db, {
      provider: "sqlite",
      schema: { user, session, account, verification, rateLimit },
    }),
    emailAndPassword: { enabled: true, minPasswordLength: 10 },
    // Kept in D1: a Worker's memory is per isolate, so an in-memory count would not hold.
    rateLimit: {
      enabled: true,
      storage: "database",
      customRules: {
        "/sign-in/email": { window: 60, max: 5 },
        [SIGN_UP_PATH]: { window: 60, max: 3 },
      },
    },
    advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } },
    // Reading the session on every API call stays one cookie check, not a D1 query, for 5 minutes.
    session: { cookieCache: { enabled: true, maxAge: 5 * 60 } },
    plugins: [admin()],
    databaseHooks: {
      user: {
        create: {
          before: async (newUser, context) => {
            const [existing] = await db.select({ id: user.id }).from(user).limit(1);
            if (existing === undefined) {
              if (newUser.email.toLowerCase() !== env.OWNER_EMAIL.trim().toLowerCase()) {
                throw new APIError("FORBIDDEN", {
                  message:
                    "This workspace is waiting for its owner: sign up with the owner’s email.",
                });
              }
              return { data: { ...newUser, role: "admin" } };
            }
            if (context?.path === SIGN_UP_PATH) {
              throw new APIError("FORBIDDEN", {
                message: "Ask an admin of this workspace to invite you.",
              });
            }
            return { data: newUser };
          },
        },
      },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
/** The signed-in person and their session, as Better Auth returns them (role included). */
export type AuthSession = Auth["$Infer"]["Session"];
