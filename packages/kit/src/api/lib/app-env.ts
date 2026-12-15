import type { RequestIdVariables } from "hono/request-id";

/** What every handler sees: the Worker's bindings (cloudflare.config.ts), typed by cf-typegen, and the request id. */
export type AppEnv = { Bindings: Env; Variables: RequestIdVariables };
