import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

import { «resource» } from "./db/tables/«resources»";
import { listQuerySchema } from "./list-query";

/** Where a «resource» stands. */
export const «RESOURCE»_STATUSES = «resource».status.enumValues;

/** A «resource» as people write it: the API checks every create with it, and the form every change. */
export const «resource»InputSchema = createInsertSchema(«resource», {
  name: z
    .string()
    .trim()
    .min(1, "Give the «resource» a name.")
    .max(120, "Keep the name under 120 characters."),
  description: z.string().trim().max(2000, "Keep the description under 2,000 characters."),
  status: z.enum(«RESOURCE»_STATUSES),
  budget: z
    .number()
    .min(0, "A budget can’t be negative.")
    .max(1_000_000_000, "Keep the budget under a billion.")
    .nullable(),
  dueDate: z.iso.date("Pick a date from the calendar.").nullable(),
}).pick({ name: true, description: true, status: true, budget: true, dueDate: true });

export type «Resource»Input = z.infer<typeof «resource»InputSchema>;

/** A change to a «resource»: any of its fields. */
export const «resource»PatchSchema = «resource»InputSchema.partial();

/** The fields a «resources» list sorts by. */
export const «RESOURCE»_SORT_KEYS = ["name", "status", "budget", "dueDate", "updatedAt"] as const;

export type «Resource»SortKey = (typeof «RESOURCE»_SORT_KEYS)[number];

/** The «resources» list's search params, in the API's query string and the page's URL alike. */
export const «resource»ListQuerySchema = listQuerySchema(«RESOURCE»_SORT_KEYS, "updatedAt").extend({
  status: z.enum(«RESOURCE»_STATUSES).optional().catch(undefined),
});

export type «Resource»ListQuery = z.infer<typeof «resource»ListQuerySchema>;
