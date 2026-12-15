import { passkey } from "@better-auth/passkey";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import { admin, magicLink } from "better-auth/plugins";
import { eq } from "drizzle-orm";

import {
  account,
  passkey as passkeyTable,
  rateLimit,
  session,
  user,
  verification,
} from "@/shared/db/tables/auth";

import { createDb } from "./db";
import type { Db } from "./db";
import { sendMail } from "./mail";
import { signInEmail } from "./sign-in-email";

const LINK_MINUTES = 10;
// Admins add people through the admin plugin; nobody else creates an account.
const INVITE_PATH = "/admin/create-user";

const isOwner = (env: Env, email: string) =>
  email.trim().toLowerCase() === env.OWNER_EMAIL.trim().toLowerCase();

async function hasAnyAccount(db: Db) {
  const [existing] = await db.select({ id: user.id }).from(user).limit(1);
  return existing !== undefined;
}

/**
 * Whether a sign-in link may go to this address: someone with an account, or the owner while the
 * workspace is empty. Anyone else gets no email, and the same answer, so nobody learns who has an
 * account by asking.
 */
async function mayReceiveLink(db: Db, env: Env, email: string) {
  const [existing] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, email.trim().toLowerCase()))
    .limit(1);
  return existing !== undefined || (isOwner(env, email) && !(await hasAnyAccount(db)));
}

/**
 * Better Auth for one request, on the Worker's bindings (they only exist per request). Mounted at
 * /api/auth/*. No passwords: an emailed link signs in, then a passkey makes it one touch. The
 * first account is the owner's (OWNER_EMAIL) and becomes the admin; admins invite the others.
 */
export function createAuth(env: Env, request: Request) {
  const db = createDb(env.DB);
  const origin = new URL(request.url).origin;

  return betterAuth({
    appName: env.APP_NAME,
    baseURL: origin,
    basePath: "/api/auth",
    secret: env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db, {
      provider: "sqlite",
      schema: { user, session, account, verification, rateLimit, passkey: passkeyTable },
    }),
    emailAndPassword: { enabled: false },
    // Kept in D1: a Worker's memory is per isolate, so an in-memory count would not hold.
    rateLimit: {
      enabled: true,
      storage: "database",
      customRules: {
        "/sign-in/magic-link": { window: 60, max: 5 },
        "/magic-link/verify": { window: 60, max: 10 },
      },
    },
    advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } },
    // Reading the session on every API call stays one cookie check, not a D1 query, for 5 minutes.
    session: { cookieCache: { enabled: true, maxAge: 5 * 60 } },
    plugins: [
      admin(),
      magicLink({
        expiresIn: LINK_MINUTES * 60,
        sendMagicLink: async ({ email, url }) => {
          if (await mayReceiveLink(db, env, email)) {
            await sendMail(env, signInEmail({ to: email, url, appName: env.APP_NAME }));
          }
        },
      }),
      passkey({ rpID: new URL(origin).hostname, rpName: env.APP_NAME, origin }),
    ],
    databaseHooks: {
      user: {
        create: {
          before: async (newUser, context) => {
            const name = newUser.name.trim() === "" ? newUser.email.split("@")[0] : newUser.name;
            if (!(await hasAnyAccount(db))) {
              if (!isOwner(env, newUser.email)) {
                throw new APIError("FORBIDDEN", {
                  message:
                    "This workspace is waiting for its owner: sign in with the owner’s email.",
                });
              }
              return { data: { ...newUser, name, role: "admin" } };
            }
            if (context?.path !== INVITE_PATH) {
              throw new APIError("FORBIDDEN", {
                message: "Ask an admin of this workspace to invite you.",
              });
            }
            return { data: { ...newUser, name } };
          },
        },
      },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
/** The signed-in person and their session, as Better Auth returns them (role included). */
export type AuthSession = Auth["$Infer"]["Session"];
