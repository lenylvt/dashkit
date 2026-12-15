import { queryOptions } from "@tanstack/react-query";
import type { InferResponseType } from "hono/client";

import { readResponse } from "@/web/dashkit/resources/read-response";
import { api } from "@/web/lib/api";
import type { «Resource»ListQuery } from "@/shared/«resources»";

/** A «resource» as the API sends it, dates as ISO strings. */
export type «Resource» = InferResponseType<(typeof api.api.«resources»)[":id"]["$get"], 200>;

/** One page of «resources» and how many match in all. */
export type «Resources»Page = InferResponseType<typeof api.api.«resources».$get, 200>;

/** Cache keys: every list under lists, each «resource» under detail(id); all covers both. */
export const «resource»Keys = {
  all: ["«resources»"] as const,
  lists: ["«resources»", "list"] as const,
  detail: (id: string) => ["«resources»", "detail", id] as const,
};

export function «resources»Query(query: «Resource»ListQuery) {
  return queryOptions({
    queryKey: [...«resource»Keys.lists, query] as const,
    queryFn: () => readResponse(api.api.«resources».$get({ query: toQueryString(query) })),
  });
}

/** How many «resources» stand in each status, and their total budget. */
export const «resource»SummaryQuery = queryOptions({
  queryKey: [...«resource»Keys.all, "summary"] as const,
  queryFn: () => readResponse(api.api.«resources».summary.$get()),
});

export function «resource»Query(id: string) {
  return queryOptions({
    queryKey: «resource»Keys.detail(id),
    queryFn: () => readResponse(api.api.«resources»[":id"].$get({ param: { id } })),
  });
}

// A query string carries text only; the API parses it back with the same schema.
function toQueryString({ status, ...query }: «Resource»ListQuery) {
  return {
    page: String(query.page),
    pageSize: String(query.pageSize),
    sort: query.sort,
    direction: query.direction,
    query: query.query,
    ...(status === undefined ? null : { status }),
  };
}
