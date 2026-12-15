/* oxlint-disable max-lines -- one list of what code cannot say: every add-on reads best side by side */
/**
 * What code cannot say about apps/www: which files never ship, where the core starts, and what each
 * add-on owns and needs from Cloudflare. Everything else (an item's files beyond these, the items
 * it needs, its packages) is computed from the import graph by build-registry.ts.
 */

/** Written by a build plugin in every project: items may import them, nobody ships them. */
export const GENERATED = [
  "src/web/route-tree.gen.ts",
  "src/api/features.gen.ts",
  "src/api/worker.gen.ts",
];

/**
 * Each project has its own (from template/, filled in by the CLI): items may import them, and the
 * site's copy never ships.
 */
export const PROJECT_FILES = [
  "package.json",
  "cloudflare.config.ts",
  ".dev.vars.example",
  "index.html",
  "src/web/app/dashkit.ts",
  "src/web/design-system/INDEX.md",
];

/** Files of the site alone: never copied into a project, never imported by an item. */
export const SITE_ONLY = [
  "migrations/**",
  "src/web/features/site/**",
  "src/web/routes/docs*.tsx",
  "src/web/features/gallery/**",
  // The site's overview shows the projects; a new project gets the template's welcome page.
  "src/web/features/overview/**",
  "src/web/routes/_app/index.tsx",
  // The reference resource: `dashkit add resource` writes it under another name.
  "src/web/features/projects/**",
  "src/web/routes/_app/projects*.tsx",
  "src/api/features/projects/**",
  "src/shared/projects.ts",
  "src/shared/db/tables/projects.ts",
];

/** The resource generator's source: these files, with "project" as the name to replace. */
export const RESOURCE_SOURCE = [
  "src/web/features/projects/**",
  "src/web/routes/_app/projects*.tsx",
  "src/api/features/projects/**",
  "src/shared/projects.ts",
  "src/shared/db/tables/projects.ts",
];

/** Where the core starts; every design-system and DashKit file they import joins it. */
export const CORE_ROOTS = [
  "vite.config.ts",
  "tsconfig.json",
  "tsconfig.base.json",
  "tsconfig.web.json",
  "tsconfig.api.json",
  "tsconfig.node.json",
  "public/**",
  "vite/**",
  "src/web/app/**",
  "src/web/routes/__root.tsx",
  "src/web/routes/_app/settings.tsx",
  "src/web/features/settings/**",
  "src/web/lib/api.ts",
  "src/web/dashkit/*",
  "src/web/dashkit/navigation/**",
  "src/web/dashkit/commands/**",
  "src/api/index.ts",
  "src/api/index.test.ts",
  "src/api/lib/app-env.ts",
  "src/api/lib/worker-part.ts",
  "src/api/lib/worker-part.test.ts",
  "src/api/lib/worker-exports.ts",
  "src/api/lib/worker-module.test-utils.ts",
  "src/api/lib/validate.ts",
];

/** Packages the core needs that no file imports: compilers, type packages, test environments. */
export const CORE_TOOLING = [
  "cf",
  "@babel/core",
  "babel-plugin-react-compiler",
  "typescript",
  "oxlint",
  "@types/node",
  "@types/react",
  "@types/react-dom",
  "happy-dom",
  "vite",
  "vite-plus",
];

/** DashKit's plumbing that is not core: each folder of src/web/dashkit is one item. */
export const SYSTEMS = {
  forms: {
    title: "Forms",
    description:
      "useAppForm: TanStack Form with the design system's fields (text, text area, number, select, checkbox, date), errors shown after the first submit, focus on the first invalid field.",
  },
  resources: {
    title: "Data",
    description:
      "readResponse and ApiError for typed API calls, useOptimisticMutation (write the cache, roll back with Retry, refetch) and useSearchText (search text in the URL once typing pauses).",
  },
} as const;

type AddonManifest = {
  title: string;
  description: string;
  /** Files of apps/www it owns (globs). */
  files: ReadonlyArray<string>;
  /** Other add-ons or systems it needs, beyond what its imports already bring. */
  items?: ReadonlyArray<string>;
  /** Bindings it adds, by name: their code and comment are read from apps/www's cloudflare.config.ts. */
  bindings?: ReadonlyArray<string>;
  /** Triggers it adds, by triggerKey (`queue:jobs`, `scheduled:0 3 * * *`), read from apps/www's config. */
  triggers?: ReadonlyArray<string>;
  /** Classes it exports (Durable Objects, Workflows), by name, read from apps/www's config. */
  exports?: ReadonlyArray<string>;
  /** Secrets for .dev.vars, by name: their comment is read from apps/www's .dev.vars.example. */
  env?: ReadonlyArray<string>;
  scripts?: Record<string, string>;
  /** Local values for its secrets in .dev.vars, such as a provider's test key. */
  localEnv?: Record<string, string>;
  /** Packages no file imports but the add-on needs (a CLI it runs). */
  tooling?: ReadonlyArray<string>;
  replaces?: ReadonlyArray<string>;
  notes: string;
};

export const ADDONS: Record<string, AddonManifest> = {
  jobs: {
    title: "Background jobs",
    description:
      "Cloudflare Queues behind enqueue(env.JOBS, name, payload): the payload is checked by the job's Zod schema, the job runs after the response, retried with a growing delay (30s to an hour), then parked in a dead letter queue. Sending mail is the first job.",
    files: ["src/api/lib/jobs.ts", "src/api/jobs/**", "src/api/worker/jobs.ts"],
    bindings: ["JOBS"],
    triggers: ["queue:jobs"],
    notes:
      "jobs: define a job with defineJob in src/api/jobs/<job>.ts, name it in job-registry.ts, run it with enqueue(c.env.JOBS, name, payload). A job runs at least once, so it must be safe to run twice. If a deploy says a queue is missing, create it and its dead letter queue: vpx cf queues create --queue-name <project>-jobs, then --queue-name <project>-jobs-failed.",
  },
  realtime: {
    title: "Realtime",
    description:
      "Durable Objects with WebSocket hibernation: useRealtime(room) keeps a page connected, publish() tells everyone in a room to refetch a query, and each room counts who is in it. Reconnects on its own; only signed-in pages of your own origin get in.",
    files: [
      "src/shared/realtime.ts",
      "src/api/classes/realtime-room.ts",
      "src/api/lib/realtime.ts",
      "src/api/features/realtime/**",
      "src/web/features/realtime/**",
    ],
    exports: ["RealtimeRoom"],
    notes:
      'realtime: after a write, await publish(workerExports(c.executionCtx).RealtimeRoom, room, { type: "invalidate", queryKey }); a page calls useRealtime(room) from src/web/features/realtime. Rooms are open to every signed-in person.',
  },
  workflows: {
    title: "Workflows",
    description:
      "Cloudflare Workflows for processes that span minutes to weeks: steps that each run once and retry on their own, sleeps that cost nothing. Ships a welcome series (an email now, tips a day later) and an admin status endpoint.",
    files: [
      "src/api/classes/welcome-workflow.ts",
      "src/api/lib/workflows.ts",
      "src/api/features/workflows/**",
    ],
    exports: ["WelcomeWorkflow"],
    notes:
      'workflows: a workflow is a class in src/api/classes/<name>-workflow.ts declared under exports in cloudflare.config.ts ({ type: "workflow", name }); reach it with workerExports(c.executionCtx).<Class>. Start the welcome series with startWelcome() after an account is created.',
  },
  ai: {
    title: "AI",
    description:
      "Workers AI through AI Gateway: POST /api/ai/chat streams the assistant's answer as plain text, and useAiChat() shows it as it is written, with stop and retry. Signed-in and rate-limited; one constant picks the model.",
    files: [
      "src/shared/ai.ts",
      "src/api/lib/ai.ts",
      "src/api/lib/ai.test.ts",
      "src/api/features/ai/**",
      "src/web/features/ai/**",
    ],
    bindings: ["AI", "AI_GATEWAY"],
    notes:
      "ai: change the model in CHAT_MODEL (src/api/lib/ai.ts); every call goes through AI Gateway (AI_GATEWAY). Workers AI runs on Cloudflare even in vp dev, so sign in with vpx cf auth login first.",
  },
  "semantic-search": {
    title: "Semantic search",
    description:
      "Vectorize with Workers AI embeddings: indexDocuments() stores text by meaning, GET /api/semantic-search?q= finds the closest documents with a score. Signed-in.",
    files: [
      "src/shared/semantic-search.ts",
      "src/api/lib/semantic-search.ts",
      "src/api/features/semantic-search/**",
    ],
    items: ["ai"],
    bindings: ["VECTORS"],
    notes:
      "semantic-search: create the index once with vpx cf vectorize create --name <project>-vectors --index-config-preset @cf/baai/bge-base-en-v1.5; call indexDocuments(env, [{ id, text, title }]) after a write and removeDocuments(env, ids) after a delete.",
  },
  analytics: {
    title: "Analytics",
    description:
      "Workers Analytics Engine: track(env, { name, who, value }) records a product event and recordRequests times each request by route, without blocking the response. Query both with SQL.",
    files: ["src/api/lib/analytics.ts", "src/api/lib/analytics.test.ts"],
    bindings: ["EVENTS"],
    notes:
      'analytics: track(c.env, { name: "invoice.sent", who: user.id }) after an action; .use(recordRequests) on a feature\'s routes to time them. Query in the dashboard (Workers → Analytics Engine) with SQL.',
  },
  version: {
    title: "Version",
    description:
      "Version Metadata: GET /api/version says which deploy answers (id, tag, upload time), for support and for a reload prompt after a release.",
    files: ["src/api/features/version/**"],
    bindings: ["VERSION"],
    notes:
      "version: GET /api/version returns { id, tag, deployedAt }; tag a deploy with vpx cf deploy --tag to see it there.",
  },
  "bot-protection": {
    title: "Bot protection",
    description:
      "Cloudflare Turnstile: the Turnstile component proves a person is behind a public form without a puzzle, requireTurnstile checks the proof on the server. Starts on Cloudflare's test keys.",
    files: [
      "src/api/lib/turnstile.ts",
      "src/api/lib/turnstile.test.ts",
      "src/api/features/turnstile/**",
      "src/web/features/turnstile/**",
    ],
    items: ["turnstile"],
    bindings: ["TURNSTILE_SITE_KEY", "TURNSTILE_SECRET_KEY"],
    env: ["TURNSTILE_SECRET_KEY"],
    localEnv: { TURNSTILE_SECRET_KEY: "1x0000000000000000000000000000000AA" },
    notes:
      "bot-protection: put <Turnstile siteKey={useTurnstileSiteKey()} onToken={…} /> in a public form and send the token as the cf-turnstile-response header; add .use(requireTurnstile) to its route. Before going live, set TURNSTILE_SITE_KEY in cloudflare.config.ts and the secret with vpx cf workers secrets update.",
  },
  charts: {
    title: "Charts",
    description:
      "bklit's charts (MIT) on the design system: line, area, bar, donut, rings, funnel, sparklines, candlestick, live line, profit and loss, particle line, composed, waterfall, box plot, scatter, heatmap, radar, radial, gauge, sunburst, sankey, gantt and choropleth, with grid, axes, hover tooltip and legend, five colour-blind-checked series colours in light and dark, and ChartFrame's table view beside every chart.",
    files: ["src/web/design-system/charts/**"],
    notes:
      "charts: compose a chart from src/web/design-system/charts (see the Charts section of INDEX.md), always inside a ChartFrame with the same rows for its table view; series take var(--chart-1) to var(--chart-5) in order, and two or more get a ChartLegend. Name tooltip rows with ChartTooltip rows={(point) => [...]}.",
  },
  cron: {
    title: "Scheduled tasks",
    description:
      "Cron triggers that run typed tasks: each task names its schedule, runs beside the others, and a failure shows in the logs. Ships a nightly purge of expired sessions and sign-in links.",
    files: ["src/api/lib/scheduled-task.ts", "src/api/scheduled/**", "src/api/worker/scheduled.ts"],
    triggers: ["scheduled:0 3 * * *"],
    notes:
      'cron: a task lives in src/api/scheduled/<task>.ts and is named in task-registry.ts; a new schedule also goes in the triggers of cloudflare.config.ts ({ type: "scheduled", schedule }). Times are UTC.',
  },
  db: {
    title: "Database",
    description:
      "D1 (SQLite at the edge) through Drizzle: one table file per feature, migrations generated by drizzle-kit, API tests on a real D1 in workerd.",
    files: [
      "drizzle.config.ts",
      "scripts/db-migrate-local.ts",
      "src/api/lib/db.ts",
      "src/api/lib/sql.ts",
      "src/api/lib/test-env.test-utils.ts",
      "src/shared/list-query.ts",
    ],
    bindings: ["DB"],
    scripts: {
      "db:generate": "drizzle-kit generate",
      "db:migrate:local": "vpx ./scripts/db-migrate-local.ts",
    },
    tooling: ["drizzle-kit"],
    notes:
      "db: tables in src/shared/db/tables/<feature>.ts (tables only); after a change run vp run db:generate, then vp run db:migrate:local. API tests use createTestEnv() (a real D1).",
  },
  mail: {
    title: "Mail",
    description:
      "Cloudflare Email Service through the EMAIL binding: sendMail(env, { to, subject, text, html }). Locally each email is written to a file and the dev server prints where.",
    files: ["src/api/lib/mail.ts"],
    bindings: ["EMAIL", "MAIL_FROM"],
    notes:
      "mail: sendMail from src/api/lib/mail.ts. Production needs MAIL_FROM on a domain onboarded to Email Service.",
  },
  "rate-limit": {
    title: "Rate limit",
    description:
      "Cloudflare's rate limiting binding behind limitWrites(): 60 writes a minute per person or address, so a runaway script gets 429 instead of filling the database.",
    files: ["src/api/lib/rate-limit.ts"],
    bindings: ["API_RATE_LIMIT"],
    notes:
      'rate-limit: put .use(limitWrites<SignedInEnv>((c) => c.get("user").id)) after requireUser on routes that write.',
  },
  auth: {
    title: "Accounts",
    description:
      "Better Auth with no passwords: an emailed sign-in link, then passkeys. The first account is the owner's (OWNER_EMAIL) and becomes the admin; admins invite the others. Account page, sign-out in ⌘K, sessions cached in a cookie.",
    files: [
      "src/api/lib/auth.ts",
      "src/api/lib/session.ts",
      "src/api/lib/sign-in-email.ts",
      "src/api/lib/sign-in.test-utils.ts",
      "src/api/features/auth/**",
      "src/api/features/setup/**",
      "src/shared/db/tables/auth.ts",
      "src/web/lib/auth.ts",
      "src/web/features/auth/**",
      "src/web/routes/sign-in.tsx",
      "src/web/routes/_app.tsx",
      "src/web/routes/_app/account.tsx",
    ],
    items: ["db", "mail", "rate-limit"],
    bindings: ["BETTER_AUTH_SECRET", "OWNER_EMAIL"],
    env: ["BETTER_AUTH_SECRET", "OWNER_EMAIL"],
    replaces: ["src/web/routes/_app.tsx"],
    notes:
      "auth: pages under routes/_app/ are behind sign-in; API routes that need a person use .use(requireUser) and Hono<SignedInEnv>; requireAdmin for admins. Tests sign in with signIn(testEnv, email).",
  },
  cache: {
    title: "Cache",
    description:
      "Workers KV behind cached(kv, key, { schema, ttlSeconds, load }): a costly read served from KV, checked by its schema, loaded again on a miss or after forget().",
    files: ["src/api/lib/cache.ts", "src/api/lib/cache.test.ts"],
    bindings: ["CACHE"],
    notes:
      "cache: cached() from src/api/lib/cache.ts for reads that may be a little stale; forget() after a change.",
  },
  storage: {
    title: "File storage",
    description:
      "R2 (S3-compatible) for uploads: POST /api/files (10 MB, safe types), served with safe headers, deleted by the uploader or an admin. useUploadFile and fileUrl on the web side.",
    files: ["src/shared/files.ts", "src/api/features/files/**", "src/web/features/files/**"],
    items: ["auth"],
    bindings: ["FILES"],
    notes:
      "storage: useUploadFile() and fileUrl(id) from src/web/features/files; limits in src/shared/files.ts.",
  },
};
