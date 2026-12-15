import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

import { project } from "./db/tables/projects";
import { listQuerySchema } from "./list-query";

/** Where a project stands. */
export const PROJECT_STATUSES = project.status.enumValues;

/** A project as people write it: the API checks every create with it, and the form every change. */
export const projectInputSchema = createInsertSchema(project, {
  name: z
    .string()
    .trim()
    .min(1, "Give the project a name.")
    .max(120, "Keep the name under 120 characters."),
  description: z.string().trim().max(2000, "Keep the description under 2,000 characters."),
  status: z.enum(PROJECT_STATUSES),
  budget: z
    .number()
    .min(0, "A budget can’t be negative.")
    .max(1_000_000_000, "Keep the budget under a billion.")
    .nullable(),
  dueDate: z.iso.date("Pick a date from the calendar.").nullable(),
}).pick({ name: true, description: true, status: true, budget: true, dueDate: true });

export type ProjectInput = z.infer<typeof projectInputSchema>;

/** A change to a project: any of its fields. */
export const projectPatchSchema = projectInputSchema.partial();

/** The fields a projects list sorts by. */
export const PROJECT_SORT_KEYS = ["name", "status", "budget", "dueDate", "updatedAt"] as const;

export type ProjectSortKey = (typeof PROJECT_SORT_KEYS)[number];

/** The projects list's search params, in the API's query string and the page's URL alike. */
export const projectListQuerySchema = listQuerySchema(PROJECT_SORT_KEYS, "updatedAt").extend({
  status: z.enum(PROJECT_STATUSES).optional().catch(undefined),
});

export type ProjectListQuery = z.infer<typeof projectListQuerySchema>;
