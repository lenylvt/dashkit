---
paths:
  - "**/src/api/**"
  - "**/src/shared/**"
  - "**/cloudflare.config.ts"
  - "**/drizzle.config.ts"
---

# API (Hono on Cloudflare Workers)

- Every route is under `/api`; every other path is the React app. A feature is `src/api/features/<feature>/`:
  `routes.ts` (HTTP only, exports `routes`), `service.ts` (logic), tests. It mounts itself at `/api/<feature>`.
- Routes are one chained Hono app so types reach the client: `new Hono<AppEnv>().get(…).post(…)`. Validate with
  `validate("json" | "query" | "param" | "form", schema)` from `api/lib/validate.ts`, never raw `zValidator`.
- REST: plural kebab-case nouns, the method is the verb, status codes that mean it (201 created, 204 no content,
  400, 401, 403, 404, 409 conflict, 429).
- Errors: `throw new HTTPException(status, { message })`. `onError` turns everything into
  `{ error: { code, message } }` and logs the unexpected; never leak a stack.
- Signed-in routes: `new Hono<SignedInEnv>().use(requireUser)`, then `c.get("user")`; never re-read cookies.
  Routes that write add `.use(limitWrites<SignedInEnv>((c) => c.get("user").id))`.
- Zod is the source of every boundary shape; types come from `z.infer`. Shared schemas live in
  `src/shared/<feature>.ts` as `<thing>Schema`. Tables live in `src/shared/db/tables/<feature>.ts` (tables only);
  their Zod schemas come from `drizzle-zod` and are narrowed with `.pick()` / `.omit()`, never retyped.
- Queries only in `api`. Migrations come from `vp run db:generate`, never by hand.
- Config and secrets are bindings in `cloudflare.config.ts` read through `c.env`; local secrets in `.dev.vars`
  (`.dev.vars.example` is committed), production ones with `vpx cf workers secrets update <NAME> --worker {{name}}`.
  No `process.env`.
- Storage by need: D1 for records, KV for cache, R2 for files, Durable Objects for realtime or per-entity state.
- Worker events beyond HTTP: a file in `src/api/worker/<name>.ts` exports `part` (a `WorkerPart`: `scheduled`, `queue`,
  `email`) and a class in `src/api/classes/<name>.ts` (Durable Object, Workflow) is exported by the Worker; the build
  writes `src/api/worker.gen.ts` from both. Declare each in `cloudflare.config.ts` (`triggers` for crons and queue
  consumers, `exports` for classes) and reach a class with `workerExports(c.executionCtx).<Class>`.
- Return types are inferred; pin a contract with `satisfies`. Every promise is awaited or returned. `===` only.
