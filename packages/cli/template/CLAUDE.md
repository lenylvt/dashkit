# {{title}}

A dashboard built with DashKit: React and Hono in one Cloudflare Worker, run by Vite+ (`vp`).

## Commands

- `vp install`, `vp dev` (UI and API on one port), `vp check` (format, lint, types), `vp test`, `vp build`,
  `vp run deploy`. Run `vp check` and `vp test` before saying a change is done. Never npm, npx or yarn.
- `vpx dashkit list` shows every component and add-on; `vpx dashkit add <name>` installs one with what it needs
  (files, packages, bindings, secrets). `vpx dashkit add resource <plural>` writes a full resource: table, API,
  tests, list and record pages. Add from the registry before writing a component by hand.
- `vp run cf-typegen` after editing `cloudflare.config.ts` (the `Env` type comes from it).
- Cloudflare goes through `vpx cf` and `cloudflare.config.ts`; never Wrangler or a `wrangler.jsonc`. Translate a
  doc's Wrangler command with `vpx cf cli search "<task>"`, never from memory; `--dry-run` a risky one.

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

## Rules

`.claude/rules/`: `code.md` always, `stack`, `api`, `web`, `design-system`, `motion`, `tests` when you touch their files.

## Skills

`.claude/skills/` holds exact values and checklists the rules only summarise. Before a task in the left column,
load the skill on the right with the Skill tool and follow it; if two fit, the first row wins.

| Task | Skill |
| --- | --- |
| A route, page, form, resource, command or add-on: how DashKit's systems work | `dashkit` |
| A screen from a Figma file or an image, with the existing components | `build-design` |
| A new screen or flow is done: ranked review, then fix what ranks high | `better-interface` |
| A commit touches UI: the same review, on the diff only | `interface-review` |
| Keyboard, focus, ARIA, forms, WCAG 2.2 | `better-accessibility` |
| Palettes, semantic tokens, contrast / grouping, alignment, responsive / type scale, wrapping | `better-colors` / `better-layout` / `better-typography` |
| Radius, shadows, icons / labels, errors, empty states / what animates and how | `better-ui` / `better-writing` / `better-motion` |
| Small details: radii, optical alignment, shadows, tabular numbers, icon swaps | `make-interfaces-feel-better` |
| Build a named transition / tune existing motion / UI an agent generates | `transitions-dev` / `transitions-polish` / `transitions-ui-generation` |
| A loading or AI effect (thinking orbs, border beam, liquid metal…) | `libraries-dev` |
| Every width from phone to desktop / what was built as a clickable flow of real screenshots (Python 3.10+) | `viewport-audit` / `ui-journey-review` |
| One component under every scenario / all its states / several versions | `break` / `state-machine` / `variant` |
| How a site or an effect was built | `explain-interface` |
| Prose for people: README, docs, emails, release notes | `deslop` |
| A number to move: faster, smaller, fewer errors (measured, with a locked proof) | `/wish <goal>` (skill `wish`) |
| Work alone for a while / find automations worth adding | `afk` / `upskill` |

## Installed

<!-- dashkit:installed:start (written by dashkit add) -->
<!-- dashkit:installed:end -->
