# DashKit (the repository that builds it)

This repo makes DashKit: the `dashkit` CLI, the registry it installs from, the template of a new project and the
docs. A project made by DashKit gets its own CLAUDE.md from `packages/cli/template/`; this file is only about
working here. The roadmap and its status: `PLAN.md`.

## Map

- `packages/kit/`: the source of every registry file. A DashKit app with every item installed, each file at the
  path it gets in a project (`src/web/design-system/…`, `src/api/features/auth/…`). It never deploys.
- `apps/www/`: the docs site (assets-only Worker). Its own code is `src/features/site` (guide, catalog) and
  `src/features/gallery` (a demo of every component); it imports the kit through `@/`. Never ships in a project.
- `packages/cli/`: the CLI, published on npm as `dashkit-cli` (the bare `dashkit` name belongs to someone else);
  its bin is `dashkit`, and `init` adds it to each project's devDependencies so `vpx dashkit` works there.
  - `src/`: the CLI (`init`, `add`, `list`, `info`, `add resource`).
  - `registry/`: the item schema, add-on manifests and the build that turns `packages/kit` into `dist/registry.json`.
  - `template/`: files only a new project gets: CLAUDE.md, `.claude/` (rules, hooks, skills), README, CI, the routes
    and app config a project starts from. `{{name}}` and `{{title}}` are replaced.
- `ISSUES.md`: the Interfaces magazine issues the design rules come from. Paid: git ignores it; read it, never commit
  or ship it.

## Commands

- `vp install` at the root, then `vp run -r check`, `vp run -r test`, `vp run -r build` for everything;
  `vp -C apps/www dev` for the docs, `vp -C packages/kit dev` for the kit with its API.
- `vp -C packages/cli run registry` rebuilds the registry and the docs' catalog after a change in `packages/kit`.
- `vp -C packages/cli run e2e [core-only addon-auth …]` creates projects in a temporary folder (core only, each
  add-on, everything plus a resource) and runs check, test and build in each: run it before a change to the
  template, the CLI or an add-on is done. Online and slow (about two minutes).
- `vp -C packages/cli run build` bundles the CLI and the registry into `dist/`; `node packages/cli/dist/cli.mjs` runs it.

## Decisions

- No example or demo code ships: a project starts with one empty home page. Demos live only in `apps/www`.
- The registry is computed: an item's files, item dependencies and npm packages come from the import graph of
  `packages/kit` (parsed, so strings never count), descriptions from `INDEX.md`. What code cannot say lives in
  `registry/catalog.ts`: kit-only files, the core's roots, and each add-on's files, bindings, secrets, scripts and
  agent notes. A file that fits nowhere fails the registry test.
- No add-on edits a file another item wrote: API features mount themselves (`features.gen.ts`), tables are one file
  each, a signed-in route types its context with `SignedInEnv`. The CLI only rewrites its marked blocks and `dashkit.json`.
- The `charts` add-on vendors bklit-ui's `packages/ui` charts (MIT, license kept in `charts/LICENSE`), grouped by
  chart type, patched onto our tokens, springs (`useChartSpring`: never a bounce), Card, SegmentedControl and
  NumberChange. Its TypeScript style rules are off for that folder only (`vite.config.ts` says why); the
  design-system rules stay on. Never copy bklit Studio (`packages/studio`): its license forbids it.
- Appearance is per device: theme, accent (`[data-accent]` recomputes `--brand-*` from one hue) and page width
  (`PageLayout`), in localStorage through `createStoredPreference`.
- Skills shipped in the template are free to redistribute, each with its license file: `transitions-*`
  (transitions.dev), `make-interfaces-feel-better`, jakubkrehel/skills (`better-*`, `afk`, `break`… MIT),
  `deslop` (stephenturner/skill-deslop, MIT), `libraries-dev`, `wish` (max-pantom/wish-kit, MIT: Claude files
  only, its lock check wired into our commit-msg hook and CI), `ui-journey-review` (BIAsia, MIT, without its
  `agents/`), plus our `dashkit`. Never ship
  `better-design-system`, `setup-design-system` or the Interfaces skills: they are paid and licensed.
- The template's `.claude/rules/` carries the owner's web rules in full (people who install DashKit lack the
  owner's global CLAUDE.md), adapted to DashKit's paths and components; check a name exists before citing it.

## Traps

- Each package keeps its own lint config; the root `vite.config.ts` only routes staged files to their package. Run
  `vp check` inside a package, never at the root. `apps/www` reuses the kit's config minus the rules about the
  kit's own layout.
- A file added to `packages/kit` becomes part of an item: give it an `INDEX.md` line if it is a design-system piece,
  or the registry test fails.
