import { and, asc, count, desc, eq, isNotNull, isNull, sql, sum } from "drizzle-orm";
import type { SQLWrapper } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";

import type { Db } from "@/api/lib/db";
import { contains } from "@/api/lib/sql";
import { project } from "@/shared/db/tables/projects";
import type { ProjectInput, ProjectListQuery } from "@/shared/projects";

// What the API returns of a project: everything but its deletion mark.
const PUBLIC_COLUMNS = {
  id: project.id,
  name: project.name,
  description: project.description,
  status: project.status,
  budget: project.budget,
  dueDate: project.dueDate,
  createdBy: project.createdBy,
  createdAt: project.createdAt,
  updatedAt: project.updatedAt,
};

// Names sort as people read them, not by byte: "apollo" next to "Apollo".
const SORT_COLUMNS = {
  name: sql`${project.name} COLLATE NOCASE`,
  status: project.status,
  budget: project.budget,
  dueDate: project.dueDate,
  updatedAt: project.updatedAt,
} satisfies Record<ProjectListQuery["sort"], SQLWrapper>;

const notFound = () =>
  new HTTPException(404, { message: "This project doesn’t exist, or was deleted." });

/** One page of the projects that match, and how many match in all. */
export async function listProjects(db: Db, query: ProjectListQuery) {
  const where = and(
    isNull(project.deletedAt),
    query.query === "" ? undefined : contains(project.name, query.query),
    query.status === undefined ? undefined : eq(project.status, query.status),
  );
  const order = query.direction === "ascending" ? asc : desc;
  const [items, total] = await Promise.all([
    db
      .select(PUBLIC_COLUMNS)
      .from(project)
      .where(where)
      // The id breaks ties, so a row never shows on two pages.
      .orderBy(order(SORT_COLUMNS[query.sort]), order(project.id))
      .limit(query.pageSize)
      .offset((query.page - 1) * query.pageSize),
    db.$count(project, where),
  ]);
  return { items, total };
}

/** How many projects stand in each status, and their budgets added up. */
export async function summarizeProjects(db: Db) {
  const rows = await db
    .select({ status: project.status, count: count(), budget: sum(project.budget).mapWith(Number) })
    .from(project)
    .where(isNull(project.deletedAt))
    .groupBy(project.status);
  const countOf = (status: (typeof project.status.enumValues)[number]) =>
    rows.find((row) => row.status === status)?.count ?? 0;
  return {
    active: countOf("active"),
    paused: countOf("paused"),
    done: countOf("done"),
    totalBudget: rows.reduce((total, row) => total + (row.budget || 0), 0),
  };
}

export async function getProject(db: Db, id: string) {
  const [found] = await db
    .select(PUBLIC_COLUMNS)
    .from(project)
    .where(and(eq(project.id, id), isNull(project.deletedAt)));
  if (!found) {
    throw notFound();
  }
  return found;
}

export async function createProject(db: Db, input: ProjectInput, createdBy: string) {
  const [created] = await db
    .insert(project)
    .values({ ...input, createdBy })
    .returning(PUBLIC_COLUMNS);
  if (!created) {
    throw new HTTPException(500, { message: "Couldn’t save the project." });
  }
  return created;
}

export async function updateProject(db: Db, id: string, patch: Partial<ProjectInput>) {
  if (Object.keys(patch).length === 0) {
    return getProject(db, id);
  }
  const [updated] = await db
    .update(project)
    .set(patch)
    .where(and(eq(project.id, id), isNull(project.deletedAt)))
    .returning(PUBLIC_COLUMNS);
  if (!updated) {
    throw notFound();
  }
  return updated;
}

/** Marks the project deleted; restoreProject brings it back. */
export async function deleteProject(db: Db, id: string) {
  const [deleted] = await db
    .update(project)
    .set({ deletedAt: new Date() })
    .where(and(eq(project.id, id), isNull(project.deletedAt)))
    .returning({ id: project.id });
  if (!deleted) {
    throw notFound();
  }
}

export async function restoreProject(db: Db, id: string) {
  const [restored] = await db
    .update(project)
    .set({ deletedAt: null })
    .where(and(eq(project.id, id), isNotNull(project.deletedAt)))
    .returning(PUBLIC_COLUMNS);
  if (!restored) {
    throw new HTTPException(404, { message: "This project can’t be restored: it isn’t deleted." });
  }
  return restored;
}
