import { queryOptions } from "@tanstack/react-query";
import type { InferResponseType } from "hono/client";

import { readResponse } from "@/web/dashkit/resources/read-response";
import { api } from "@/web/lib/api";
import type { ProjectListQuery } from "@/shared/projects";

/** A project as the API sends it, dates as ISO strings. */
export type Project = InferResponseType<(typeof api.api.projects)[":id"]["$get"], 200>;

/** One page of projects and how many match in all. */
export type ProjectsPage = InferResponseType<typeof api.api.projects.$get, 200>;

/** Cache keys: every list under lists, each project under detail(id); all covers both. */
export const projectKeys = {
  all: ["projects"] as const,
  lists: ["projects", "list"] as const,
  detail: (id: string) => ["projects", "detail", id] as const,
};

export function projectsQuery(query: ProjectListQuery) {
  return queryOptions({
    queryKey: [...projectKeys.lists, query] as const,
    queryFn: () => readResponse(api.api.projects.$get({ query: toQueryString(query) })),
  });
}

/** How many projects stand in each status, and their total budget. */
export const projectSummaryQuery = queryOptions({
  queryKey: [...projectKeys.all, "summary"] as const,
  queryFn: () => readResponse(api.api.projects.summary.$get()),
});

export function projectQuery(id: string) {
  return queryOptions({
    queryKey: projectKeys.detail(id),
    queryFn: () => readResponse(api.api.projects[":id"].$get({ param: { id } })),
  });
}

// A query string carries text only; the API parses it back with the same schema.
function toQueryString({ status, ...query }: ProjectListQuery) {
  return {
    page: String(query.page),
    pageSize: String(query.pageSize),
    sort: query.sort,
    direction: query.direction,
    query: query.query,
    ...(status === undefined ? null : { status }),
  };
}
