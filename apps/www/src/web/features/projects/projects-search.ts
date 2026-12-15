import { z } from "zod";

import { PROJECT_SORT_KEYS, projectListQuerySchema } from "@/shared/projects";
import type { ProjectSortKey } from "@/shared/projects";

/** The projects page's URL: the list's query, and new=true while the create dialog is open. */
export const projectsSearchSchema = projectListQuerySchema.extend({
  new: z.boolean().optional().catch(undefined),
});

export type ProjectsSearch = z.infer<typeof projectsSearchSchema>;

/** The list's defaults, kept out of the URL so a plain /projects stays plain. */
export const PROJECTS_SEARCH_DEFAULTS = projectListQuerySchema.parse({});

export function isProjectSortKey(id: string): id is ProjectSortKey {
  return PROJECT_SORT_KEYS.some((key) => key === id);
}
