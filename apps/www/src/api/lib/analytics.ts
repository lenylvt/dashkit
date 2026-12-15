import { createMiddleware } from "hono/factory";
import { routePath } from "hono/route";

/**
 * One product event in Analytics Engine: `name` says what happened (`invoice.sent`), `who` is
 * the sampling key (a user or workspace id), `value` a number to sum (an amount, a duration).
 * Writes never block the response and never fail it.
 */
export function track(env: Env, event: { name: string; who?: string; value?: number }) {
  env.EVENTS.writeDataPoint({
    indexes: [event.who ?? "anonymous"],
    blobs: [event.name],
    doubles: [event.value ?? 1],
  });
}

/**
 * Records every request of the routes it is used on: method and route pattern (never the raw URL,
 * which may hold ids or emails), status and duration in ms. Query it with SQL in the dashboard:
 * `SELECT blob2 AS route, quantileWeighted(0.95)(double1, _sample_interval) FROM "<dataset>"`.
 */
export const recordRequests = createMiddleware<{ Bindings: Env }>(async (c, next) => {
  const started = performance.now();
  await next();
  c.env.EVENTS.writeDataPoint({
    indexes: [routePath(c)],
    blobs: ["request", `${c.req.method} ${routePath(c)}`, String(c.res.status)],
    doubles: [performance.now() - started],
  });
});
