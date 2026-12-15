# DashKit (the repository that builds it)

This repo makes DashKit: the `dashkit` CLI, the registry it installs from, the template of a new project and the
site. A project made by DashKit gets its own CLAUDE.md from `packages/dashkit/template/`; this file is only about
working here. The roadmap and its status: `PLAN.md`.

## Map

- `apps/www/`: the site and the source of every registry file. It is a DashKit project with every item installed,
  each file at the path it gets in a project (`src/web/design-system/…`, `src/api/features/auth/…`). Code that only the
  site needs lives in `src/web/features/site/` and in its routes, and never ships.
- `packages/dashkit/`: the published package.
  - `src/`: the CLI (`init`, `add`, `list`, `info`, `add resource`).
  - `registry/`: the item schema, add-on manifests and the build that turns `apps/www` into `dist/registry.json`.
  - `template/`: files only a new project gets: CLAUDE.md, `.claude/` (rules, hooks, skills), README, CI, the routes
    and app config a project starts from. `{{name}}` is replaced by the project name.
- `ISSUES.md`: the Interfaces magazine issues the design rules come from. Paid: git ignores it; read it, never commit
  or ship it.

## Commands

- `vp install` at the root, then `vp run -r check`, `vp run -r test`, `vp run -r build` for everything, or
  `vp -C apps/www dev` for the site.
- `vp -C packages/dashkit run registry` rebuilds the registry after a change in `apps/www`.
- `vp -C packages/dashkit run e2e [core-only addon-auth …]` creates projects in a temporary folder (core only, each
  add-on, everything plus a resource) and runs check, test and build in each: run it before a change to the
  template, the CLI or an add-on is done. Online and slow (about two minutes).
- `vp -C packages/dashkit run build` bundles the CLI and the registry into `dist/`; `node packages/dashkit/dist/cli.mjs`
  runs it.

## Decisions

- The registry is computed: an item's files, item dependencies and npm packages come from the import graph of
  `apps/www` (parsed, so strings never count), descriptions from `INDEX.md`. What code cannot say lives in
  `registry/catalog.ts`: site-only files, the core's roots, and each add-on's files, bindings, secrets, scripts and
  agent notes. A file that fits nowhere fails the registry test.
- No add-on edits a file another item wrote: API features mount themselves (`features.gen.ts`), tables are one file
  each, a signed-in route types its context with `SignedInEnv`. The CLI only rewrites its marked blocks and `dashkit.json`.
- The `charts` add-on vendors bklit-ui's `packages/ui` charts (MIT, license kept in `charts/LICENSE`), patched onto our
  tokens, springs, Card, SegmentedControl and NumberChange. Its TypeScript style rules are off for that folder only
  (`vite.config.ts` says why); the design-system rules stay on. Never copy bklit Studio (`packages/studio`): its
  license forbids it.
- Skills shipped in the template are the ones free to redistribute (`transitions-*` under transitions.dev's license,
  `make-interfaces-feel-better` under MIT) plus our own `dashkit` skill. Never copy the paid Interfaces skills here.

## Traps

- Each package keeps its own lint config; the root `vite.config.ts` only routes staged files to their package. Run
  `vp check` inside a package, never at the root.
- A file added to `apps/www` outside `features/site` becomes part of an item: give it an `INDEX.md` line if it is a
  design-system piece, or the registry test fails.
