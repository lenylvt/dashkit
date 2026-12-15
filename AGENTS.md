# DashKit

A dashboard starter: Vite+ (`vp`) web app and Hono API on one Cloudflare Worker, D1 through Drizzle, Better Auth. Build from what exists; read `src/web/design-system/INDEX.md` before any UI.

## Commands beyond vp dev / check / test / build

- `vp run dashkit add resource <word> [--plural <word>]`: a whole resource in the shape of projects. Then shape its fields (table, `src/shared/<plural>.ts`, form, columns, page) and run `vp run db:generate`.
- `vp run db:generate` after any change to `src/shared/db/schema.ts`; `vp run db:migrate:local` to apply locally (`cf d1 migrations apply` takes only a remote ID).
- `vp run cf-typegen` after a binding changes in `cloudflare.config.ts`.
- Run TypeScript files with `vpx <file>`; Vite+ docs are in `node_modules/vite-plus/docs`.

## Map

- `src/web/dashkit/`: the kit between the design system and features. `navigation/` builds the sidebar, ⌘K "Go to", "G then <letter>" hotkeys, breadcrumb and titles from each route's `staticData` (`title`, `nav: { group, icon, hotkey, actions }`); `DashboardPage` frames every page. `forms/` is `useAppForm` with the system's fields. `resources/` holds `readResponse`, `ApiError`, `useOptimisticMutation`, `useSearchText`. `commands/` takes page commands for ⌘K.
- `src/web/app/dashkit.ts`: the app's name, icon and sidebar groups (typed: a route's `nav.group` must be one of them).
- Features (same name on both sides): `auth` (sign-in, owner setup, sign-out), `projects` (the reference resource), `overview`, `settings`, `gallery` (the design system at /design-system, dev only in the menu), `setup` (api: is the workspace empty).
- `src/api/lib/`: `auth.ts` (Better Auth per request), `session.ts` (`withSession`, `requireUser`, `requireAdmin`), `rate-limit.ts`, `sql.ts` (`contains`), `test-env.test-utils.ts` (a workerd D1 for API tests).
- `src/shared/list-query.ts`: one schema for a list's page, sort, direction and search, read by the API and the page URL alike.

## Decisions

- Owner: only `OWNER_EMAIL` can create the first account, which becomes the admin; sign-up then closes and admins invite.
- A resource deletes softly (`deletedAt`) so its toast offers Undo; lists filter deleted rows out.
- Mutations write the cache first (`useOptimisticMutation`), roll back with a toast and Retry, then refetch.
- Lists keep every view setting in the URL; defaults are stripped from it (`stripSearchParams`); the search text reaches the URL once typing pauses.
- A record route sets its title with `pageTitle(name, dashkit.name)` in `head`; the breadcrumb shows the name alone.

## Traps

- Route files import `validateSearch` schemas and queries from their own files, never a feature's `index.ts`: route options sit in the entry chunk, and the index drags the whole feature in.
- `scripts/dashkit/templates/` are the projects files with names as «resource»: after changing a projects file, regenerate its template, or `render-resource.test.ts` fails and says which.
- D1 refuses a statement with more than 100 bound parameters, which local SQLite accepts: chunk growing lists.
- `.cloudflare/types` (the `Env` type) is generated and ignored by git: `vp run cf-typegen` on a fresh clone.
- Better Auth tables in `schema.ts` came from `@better-auth/cli`; regenerate them, don't hand-edit, when adding an auth plugin.
