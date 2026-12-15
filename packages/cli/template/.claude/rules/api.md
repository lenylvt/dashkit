---
paths:
  - "**/src/api/**"
  - "**/src/shared/**"
  - "**/cloudflare.config.ts"
  - "**/migrations/**"
---

# API (Hono on Cloudflare Workers)

- Docs: https://hono.dev/llms-full.txt and https://developers.cloudflare.com/workers/
- `web` imports `api` only as `import type { AppType }`; `api` never imports `web`; both import `shared`.
- Every route is under `/api` (`assets.runWorkerFirst`); every other path is the React app. A feature is
  `src/api/features/<feature>/`, named like its `src/web/features/<feature>/`: `routes.ts` (HTTP only, exports
  `routes`), `service.ts` (logic), tests. It mounts itself at `/api/<feature>` (`features.gen.ts`).
- Routes are one chained Hono app so types reach the client: `new Hono<AppEnv>().get(…).post(…)`. Handlers stay thin:
  validate with `validate("json" | "query" | "param" | "form", schema)` from `api/lib/validate.ts` (never raw
  `zValidator`, whose 400 has another shape), call `service.ts`, return `c.json(…)`.
- REST: plural kebab-case nouns (`/api/invoices/:id`), the method is the verb (GET list/read, POST create, PATCH
  update, DELETE remove), status codes that mean it (201, 204, 400, 401, 403, 404, 409 conflict, 429).
- Errors: `throw new HTTPException(status, { message })`. `onError` turns everything into
  `{ error: { code, message } }` and logs the unexpected with `console.error`; never leak a stack.
- `src/api/index.ts` already sets security headers, CSRF checks on form posts, a request id, a 1 MB JSON / 12 MB
  upload body limit and structured error logs; a webhook from another site gets its own `csrf({ origin })`. Never
  weaken them for one route.
- Signed-in routes: `new Hono<SignedInEnv>().use(requireUser)`, then `c.get("user")`; never re-read cookies. Routes
  that write add `.use(limitWrites<SignedInEnv>((c) => c.get("user").id))`. Accounts are Better Auth on D1 at
  `/api/auth/*`, built per request from `c.env`; the client is `web/lib/auth.ts`.
- Zod is the source of every boundary shape (input, output, env, stored JSON, third-party responses): write the
  schema, infer the type with `z.infer`, never a matching `type` by hand. Shared schemas live in
  `src/shared/<feature>.ts` as `<thing>Schema` with `type <Thing>`.
- D1 data has one definition: the Drizzle table in `src/shared/db/tables/<feature>.ts` (tables only). Its Zod schemas
  come from `drizzle-zod` (`createSelectSchema` / `createInsertSchema` / `createUpdateSchema`), narrowed in
  `src/shared/<feature>.ts` with `.pick()` / `.omit()` and overrides as Zod schemas (the callback form is mistyped
  under Zod 4); never retyped. Queries only in `api`. Migrations come from `vp run db:generate`, never by hand;
  local: `vp run db:migrate:local`; remote: `vpx cf d1 migrations apply <database-id> --dir migrations`.
- Config and secrets are bindings in `cloudflare.config.ts` (`bindings.d1(…)`, `bindings.secret()`), typed into
  `.cloudflare/types`, read through `c.env`. Local secrets in `.dev.vars` (`.dev.vars.example` committed),
  production ones with `vpx cf workers secrets update <NAME> --worker {{name}}`. No `process.env`.
- Storage by need: D1 for records, KV for cache, R2 for files, Durable Objects for realtime and per-entity state
  (chat, presence, counters, rate limits). Resources are `{{name}}-<purpose>`; bindings stay short (`DB`, `CACHE`).
- Worker events beyond HTTP: `src/api/worker/<name>.ts` exports `part` (`scheduled`, `queue`, `email`) and
  `src/api/classes/<name>.ts` a Durable Object or Workflow; the build writes `worker.gen.ts`. Declare each in
  `cloudflare.config.ts` (`triggers`, `exports`); reach a class with `workerExports(c.executionCtx).<Class>`.
- Return types are inferred; pin a contract with `satisfies`. `===` only; every promise awaited or returned. A
  value from an index (`list[i]`, `record[key]`) may be `undefined` and is checked.
