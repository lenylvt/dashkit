# DashKit plan

What DashKit is, where it is going and in what order. Update a step's status in the commit that finishes it.

## The product

DashKit scaffolds full-stack dashboards that are ready on the first commit: one Cloudflare Worker (Hono API + React app),
Vite+ for every tool, a strict design system, and an agent setup (CLAUDE.md, rules, hooks, skills) that keeps the code to
the same standard whoever writes it. People pick what they need; nothing else is installed.

1. **Core, always installed.** The design system foundations (tokens, springs, theme, density, transitions), the
   primitives the shell needs, and the automatic systems: navigation from route `staticData` (sidebar, ⌘K, "G then
   letter", breadcrumb, titles), loading through `Reveal` (skeleton → content cross-fade), `Card.Panel resize`, icon
   and text swaps, number changes, toasts with undo. Plus the config (Vite+, lint, git hooks, CI, Cloudflare) and the
   agent setup.
2. **Components, on demand.** Every other design-system piece is one item (`dashkit add data-table`). An item brings the
   items it imports and the packages it needs, and nothing more: TanStack Virtual arrives with `list` or `data-table`,
   TanStack Form with `forms`.
3. **Add-ons, on demand.** Server capabilities wired to Cloudflare: `db` (D1 + Drizzle), `mail` (Cloudflare Email),
   `auth` (Better Auth: email link and passkeys, no passwords; first account is the owner), `cache` (KV), `storage`
   (R2, S3-compatible), `rate-limit`. Each declares its bindings, secrets, packages, scripts and agent notes.
4. **Generators.** `dashkit add resource <name>`: table, API with tests, list and record pages, menu entry.
5. **The site** (`apps/www`): every component live, every add-on and system explained, install commands. It is a
   DashKit app with every item installed, so it is also the proof that they work together.

## Principles

- **The registry is computed, not curated.** `apps/www` holds every file at the path it gets in a project. An item's
  files, its item dependencies and its npm packages come from the import graph; descriptions come from the design
  system's `INDEX.md`. Only add-ons have a hand-written manifest, for what code cannot say (bindings, secrets, notes).
- **Conventions over patches.** An add-on never edits a file someone else wrote. API features mount themselves
  (`src/api/features/*/routes.ts` → generated `features.gen.ts`), tables are one file each in `src/shared/db/tables/`,
  Hono's `ContextVariableMap` carries per-addon context. The CLI owns only marked blocks (bindings, env example,
  installed list in CLAUDE.md) and `dashkit.json`.
- **You own the code.** Files are copied, like shadcn/ui: no runtime package to upgrade around. `dashkit diff` shows
  what changed upstream.
- **Any registry.** The CLI reads the bundled registry, a folder or a URL, so a company can host its own items.
- **Token-efficient agents.** CLAUDE.md stays under 60 lines; rules live in `.claude/rules/` scoped by path, so an agent
  editing the API never loads the motion rules. Skills ship only when free to redistribute.

## Steps

| # | Step | Status |
|---|------|--------|
| 1 | Workspace: `apps/www` (site + every file), `packages/dashkit` (CLI, registry, template), monorepo-aware hooks | done |
| 2 | API features mount themselves; tables split per feature; signed-in routes typed by `SignedInEnv` | done |
| 3 | Add-ons in www: `mail`, `auth` rebuilt on email link + passkey, `cache`, `storage`, `rate-limit` | done (passkey ceremony not tried in a browser) |
| 4 | Registry: item schema, import-graph build, add-on manifests, tests (every file owned once, deps resolvable) | done |
| 5 | Template: strict CLAUDE.md + path-scoped rules from the web rules, hooks, free skills, CI, README | done |
| 6 | CLI: `init` (interactive or flags), `add`, `list`, `info`, `add resource`; end-to-end test of new projects | done (`vp run e2e`: 8 projects pass) |
| 7 | Site: home, docs, components with live demos, add-ons, systems | done (`/docs`) |
| 8 | Verify: new projects (core only, every add-on) pass install, check, test, build; site seen at 390 and 1280, light and dark | done (8 projects pass; `vp run -r check`, `test`, `build` pass) |

## Round 2: clean, public, AI-first (2026-12-15)

Status: `[ ]` to do, `[x]` done. One commit per line.

**Structure**
- [x] `packages/kit/`: the source of every item, laid out as in a project (was `apps/www` minus the site)
- [x] `apps/www/`: the documentation site only, a static app that imports the kit; no demo dashboard
- [x] `packages/cli/` (npm name `dashkit-cli`, bin `dashkit`): CLI, registry build, template (was `packages/dashkit`)
- [x] Charts sorted into one folder per chart family plus `core/`, not 200 flat files
- [x] Template ships no example: no `features/home`, one empty home route
- [x] Pin oxlint to the version vite-plus bundles: a newer one cannot load `vite.config.ts`

**Design system**
- [x] Lighter edges on fields, checks, cards and dividers, from tokens
- [x] Sidebar icons in the tertiary gray until their item is current
- [x] No bounce anywhere: chart springs critically damped, no overshooting easing
- [x] Page header: the breadcrumb row always holds its place and lines up with the sidebar toggle
- [x] Appearance: one page width for every page (small, medium or large = full, responsive) and accent colors, in
      settings, ⌘K and the docs
- [x] Charts read only tokens; add brush, callouts, trend line, markers, reference areas, bands, loading
      skeletons, dither and shader reveal

**Platform**
- [x] Hono: secure headers, CSRF, request id, body limit, health route, one error shape, structured error logs
      (no Server-Timing: it would tell any visitor how long each internal step takes)
- [x] Cloudflare: observability (logs, traces, redacted query strings), smart placement, preview URLs, CI deploy
      with D1 migrations, assets-only docs site
- [ ] Cloudflare: a staging environment (`--mode staging` with its own resources), once cf documents per-mode bindings

**Agents**
- [x] Template CLAUDE.md and rules match the web rules; skills `jakubkrehel/skills` and `deslop` shipped and listed
- [x] This repo's CLAUDE.md and README explain the three folders

**Verify**
- [x] `vp run -r check`, `test`, `build`, `e2e`; site seen at 390 and 1280, light and dark

## Round 3: field report from a migration (2026-12-15)

What an existing app (Tutorat) hit moving onto DashKit. Status as in round 2.

**Publish**
- [ ] `dashkit-cli` on npm: stage, approve with 2FA, then `vp dlx dashkit-cli init` on a clean cache outside this repo

**CLI**
- [x] `add` plans every file in memory and writes only when all of it fits: a failure leaves the project untouched
- [x] A UI-only item installs in a project without env or bindings markers; `package.json` keeps its bytes when nothing changes
- [x] `add` with no name lets you pick; `--no-install` says the steps left; new packages say to restart `vp dev --force`
- [x] `info` lists what an item uses from the core; INDEX.md points at files, never folders (tested)
- [x] The repo's hook link is tested

**Design system**
- [x] Preferences survive denied or full storage (private mode, sandboxed frames), stored as `dashkit:<key>`
- [x] Phone menu: Search is a row of the menu (its stagger, its corners), not a second frame
- [x] Toasts sit above the Menu pill on phones; dialogs stay clear of notches and scroll inside
- [x] Tabs controlled without `defaultValue`; SegmentedControl `ref`; NumberField `onValueCommitted`; OTP and
      NumberField `disabledReason`; Combobox server filtering; Dialog `initialFocus`
- [x] Motion's engine loads after the first paint
- [ ] One `foundations/messages.ts` for the built-in English strings (StatCard, AccentPicker, AppShell), to translate in one place
- [ ] PageHeader: a slot beside the title for contextual help
- [ ] VirtualRows on the AppShell's scroll area, for a long list that scrolls with the page

**Adoption of an existing app**
- [ ] `dashkit adopt`: tokens as an additive stylesheet mapped onto the app's own variables, UI items only, no
      template, no config rewrite
- [ ] A registry the shadcn CLI can read, served by the docs site

## Later

`dashkit diff` and `update`, `doctor`, charts (read the dataviz skill first), team admin (invites, roles), queues and
cron, Durable Objects for realtime, AI, published package and hosted registry.
