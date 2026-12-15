# {{title}}

A dashboard built with DashKit: React and Hono in one Cloudflare Worker, run by Vite+ (`vp`).

## Commands

- `vp install`, `vp dev` (UI and API on one port), `vp check` (format, lint, types), `vp test`, `vp build`,
  `vp run deploy`. Run `vp check` and `vp test` before saying a change is done.
- `vpx dashkit list` shows every component and add-on; `vpx dashkit add <name>` installs one with what it needs
  (files, packages, bindings, secrets). `vpx dashkit add resource <plural>` writes a full resource: table, API,
  tests, list and record pages.
- `vp run cf-typegen` after editing `cloudflare.config.ts` (the `Env` type comes from it).
- Cloudflare goes through `vpx cf` and `cloudflare.config.ts`; never Wrangler or a `wrangler.jsonc`. Translate a
  doc's Wrangler command with `vpx cf cli search "<task>"`, never from memory.

## Map

- `src/web/app/`: entry and providers; `dashkit.ts` (name, mark, sidebar groups); `app-hotkeys.ts`.
- `src/web/design-system/`: the only place colors, sizes, radii, shadows and motion live. Read `INDEX.md` before
  building UI: what it does not list does not exist yet.
- `src/web/dashkit/`: the systems: navigation built from routes, the command menu, forms, data.
- `src/web/routes/`: thin route files. A page under `_app/` sits in the dashboard frame and puts itself in the
  sidebar, breadcrumb, title and ⌘K through `staticData`.
- `src/web/features/<feature>/` and `src/api/features/<feature>/`: same name on both sides. An API feature's
  `routes.ts` exports `routes` and is mounted at `/api/<feature>` by itself.
- `src/shared/`: Zod schemas both sides use; `src/shared/db/tables/<feature>.ts` for tables.

## Always

- TypeScript strict with no `any`, `!` or `as` (except `as const`): parse `unknown` with Zod where data enters.
- A screen only assembles design-system components through their props. Missing piece: add it to the design
  system once (component or variant, `INDEX.md` line, gallery demo), then use it.
- Comments say why, never what. Files are kebab-case and named after their main export; no `utils` files.
- Tests sit beside their file and run the real code: no `vi.mock`, no stubbed globals, no fixed sleeps.
- Lint warnings are tasks. A disable carries its reason: `// oxlint-disable-next-line <rule> -- <reason>`.
- Conventional Commits (`feat(billing): add invoice export`); never `--no-verify`.
- After a visual change, open it on `vp dev` at 390 and 1280 wide, light and dark, and look before saying it works.
- Cloudflare resources are named `{{name}}-<purpose>` (`{{name}}-db`); bindings stay short (`DB`).

Rules for each area (`.claude/rules/`) load when you work on its files. Skills: `dashkit` (how the systems
work and how to extend them), `transitions-dev`, `transitions-polish`, `transitions-ui-generation`,
`make-interfaces-feel-better`.

## Installed

<!-- dashkit:installed:start (written by dashkit add) -->
<!-- dashkit:installed:end -->
