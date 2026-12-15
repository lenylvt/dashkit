import type { Db } from "@/api/lib/db";
import { user } from "@/shared/db/tables/auth";

/** Whether nobody has an account yet: the sign-in page then offers to create the first one. */
export async function isWorkspaceEmpty(db: Db) {
  const [existing] = await db.select({ id: user.id }).from(user).limit(1);
  return existing === undefined;
}
