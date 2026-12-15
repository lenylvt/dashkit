import { and, asc, count, desc, eq, isNotNull, isNull, sql, sum } from "drizzle-orm";
import type { SQLWrapper } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";

import type { Db } from "@/api/lib/db";
import { contains } from "@/api/lib/sql";
import { «resource» } from "@/shared/db/tables/«resources»";
import type { «Resource»Input, «Resource»ListQuery } from "@/shared/«resources»";

// What the API returns of a «resource»: everything but its deletion mark.
const PUBLIC_COLUMNS = {
  id: «resource».id,
  name: «resource».name,
  description: «resource».description,
  status: «resource».status,
  budget: «resource».budget,
  dueDate: «resource».dueDate,
  createdBy: «resource».createdBy,
  createdAt: «resource».createdAt,
  updatedAt: «resource».updatedAt,
};

// Names sort as people read them, not by byte: "apollo" next to "Apollo".
const SORT_COLUMNS = {
  name: sql`${«resource».name} COLLATE NOCASE`,
  status: «resource».status,
  budget: «resource».budget,
  dueDate: «resource».dueDate,
  updatedAt: «resource».updatedAt,
} satisfies Record<«Resource»ListQuery["sort"], SQLWrapper>;

const notFound = () =>
  new HTTPException(404, { message: "This «resource» doesn’t exist, or was deleted." });

/** One page of the «resources» that match, and how many match in all. */
export async function list«Resources»(db: Db, query: «Resource»ListQuery) {
  const where = and(
    isNull(«resource».deletedAt),
    query.query === "" ? undefined : contains(«resource».name, query.query),
    query.status === undefined ? undefined : eq(«resource».status, query.status),
  );
  const order = query.direction === "ascending" ? asc : desc;
  const [items, total] = await Promise.all([
    db
      .select(PUBLIC_COLUMNS)
      .from(«resource»)
      .where(where)
      // The id breaks ties, so a row never shows on two pages.
      .orderBy(order(SORT_COLUMNS[query.sort]), order(«resource».id))
      .limit(query.pageSize)
      .offset((query.page - 1) * query.pageSize),
    db.$count(«resource», where),
  ]);
  return { items, total };
}

/** How many «resources» stand in each status, and their budgets added up. */
export async function summarize«Resources»(db: Db) {
  const rows = await db
    .select({ status: «resource».status, count: count(), budget: sum(«resource».budget).mapWith(Number) })
    .from(«resource»)
    .where(isNull(«resource».deletedAt))
    .groupBy(«resource».status);
  const countOf = (status: (typeof «resource».status.enumValues)[number]) =>
    rows.find((row) => row.status === status)?.count ?? 0;
  return {
    active: countOf("active"),
    paused: countOf("paused"),
    done: countOf("done"),
    totalBudget: rows.reduce((total, row) => total + (row.budget || 0), 0),
  };
}

export async function get«Resource»(db: Db, id: string) {
  const [found] = await db
    .select(PUBLIC_COLUMNS)
    .from(«resource»)
    .where(and(eq(«resource».id, id), isNull(«resource».deletedAt)));
  if (!found) {
    throw notFound();
  }
  return found;
}

export async function create«Resource»(db: Db, input: «Resource»Input, createdBy: string) {
  const [created] = await db
    .insert(«resource»)
    .values({ ...input, createdBy })
    .returning(PUBLIC_COLUMNS);
  if (!created) {
    throw new HTTPException(500, { message: "Couldn’t save the «resource»." });
  }
  return created;
}

export async function update«Resource»(db: Db, id: string, patch: Partial<«Resource»Input>) {
  if (Object.keys(patch).length === 0) {
    return get«Resource»(db, id);
  }
  const [updated] = await db
    .update(«resource»)
    .set(patch)
    .where(and(eq(«resource».id, id), isNull(«resource».deletedAt)))
    .returning(PUBLIC_COLUMNS);
  if (!updated) {
    throw notFound();
  }
  return updated;
}

/** Marks the «resource» deleted; restore«Resource» brings it back. */
export async function delete«Resource»(db: Db, id: string) {
  const [deleted] = await db
    .update(«resource»)
    .set({ deletedAt: new Date() })
    .where(and(eq(«resource».id, id), isNull(«resource».deletedAt)))
    .returning({ id: «resource».id });
  if (!deleted) {
    throw notFound();
  }
}

export async function restore«Resource»(db: Db, id: string) {
  const [restored] = await db
    .update(«resource»)
    .set({ deletedAt: null })
    .where(and(eq(«resource».id, id), isNotNull(«resource».deletedAt)))
    .returning(PUBLIC_COLUMNS);
  if (!restored) {
    throw new HTTPException(404, { message: "This «resource» can’t be restored: it isn’t deleted." });
  }
  return restored;
}
