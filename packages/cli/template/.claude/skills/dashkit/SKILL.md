---
name: dashkit
description: How this DashKit project works and how to extend it. Use before adding a page, a resource, an API feature, a component, an add-on, a shortcut or a command, and when the sidebar, breadcrumb, command menu, loading states or forms do something unexpected.
---

# DashKit

A DashKit project is a design system plus systems that do the repetitive work, so a feature only says what is
specific to it. Read `src/web/design-system/INDEX.md` before building UI.

## Add things with the CLI first

- `vpx dashkit list` (`--json` for a machine) lists components, systems, add-ons and generators, with what is
  installed. `vpx dashkit info <name>` shows an item's files, packages, bindings and notes.
- `vpx dashkit add <name…>` copies the item and everything it needs, adds its packages, Cloudflare bindings,
  secrets and scripts, and records it in `dashkit.json` and the Installed block of CLAUDE.md. It never overwrites
  a file you changed; it says which and stops.
- `vpx dashkit add resource <plural>` writes a resource end to end: table, schemas, API with tests, list page
  (search, filters, sort and pages in the URL), record page, optimistic create, edit and delete with Undo. Then
  `vp run db:generate` and `vp run db:migrate:local`.

## Pages place themselves

A route file under `src/web/routes/_app/` declares where it belongs; nothing else needs editing:

```tsx
export const Route = createFileRoute("/_app/invoices")({
  staticData: {
    title: "Invoices",
    nav: { group: "Workspace", icon: InvoiceIcon, hotkey: "I", order: 2 },
  },
  validateSearch: invoicesSearchSchema,
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(invoicesQuery(deps)),
  component: InvoicesPage,
});
```

- The sidebar, the mobile menu, the breadcrumb, the tab title ("Invoices · Product"), ⌘K's "Go to" group and the
  "G then I" shortcut all come from `staticData`. Groups are declared once in `src/web/app/dashkit.ts`; a group
  that does not exist is a type error.
  `dashkit.ts` also sets `search`: "sidebar" (the default, a Search ⌘K field at the top of the sidebar that
  opens the command menu) or "shortcut-only".
- A record page sets its title from its data:
  `head: ({ loaderData }) => ({ meta: [{ title: pageTitle(loaderData?.name, dashkit.name) }] })`.
- `nav.actions` lists things the page can start (`{ id, label, search: { new: true } }`): ⌘K opens the page with
  that search and the page reads it.
- Inside a page, `<DashboardPage description actions views>` renders the header (title and breadcrumb come
  from the route) inside `PageLayout`, at the width people pick in Settings; every page shares it. `usePageCommands({ label, commands })` adds the page's actions to ⌘K while it is open.

## API features mount themselves

`src/api/features/<feature>/routes.ts` exports `routes` (a chained `Hono` app). The Vite plugin
`vite/api-features.ts` writes `src/api/features.gen.ts`, which mounts it at `/api/<feature>`; the web client is
typed from it. Never edit `features.gen.ts` or `route-tree.gen.ts`.

## Worker events and classes

- `vite/worker-parts.ts` writes `src/api/worker.gen.ts`, the Worker's entry: `app.fetch`, every `part` exported by
  `src/api/worker/*.ts` (composed by `composeWorkerParts`: all run, failures are reported together) and every class
  of `src/api/classes/*.ts`. Never edit it; add a file instead.
- A cron is a task in `src/api/scheduled/` named in `task-registry.ts`; a queue job is a `defineJob` in
  `src/api/jobs/` named in `job-registry.ts` and sent with `enqueue`. Both also need their entry under `triggers` in
  `cloudflare.config.ts`; a class needs one under `exports`.

## Data and forms

- `readResponse(api.api.invoices.$get({ query }))` returns the typed body or throws an `ApiError` with the API's
  message.
- `useOptimisticMutation({ mutationFn, queryKey, optimistic, errorTitle })` writes the expected result into the
  cache, rolls back with a toast that says why and retries, then refetches.
- `useSearchText` keeps a search box in the URL once typing pauses.
- `useAppForm({ defaultValues, validators: { onChange: schema }, onSubmit })` with `form.AppField` and the
  field components (`TextField`, `TextAreaField`, `NumberInputField`, `SelectField`, `CheckboxField`,
  `DateField`) and `SubmitButton`: errors after the first submit, focus on the first invalid field.

## Built-in motion and states

`Reveal` (skeleton → content cross-fade, announced), `Card.Panel resize="animate"` (height follows content),
`IconSwap` and `TextSwap` (in-place changes), `NumberChange`, `Enter` (staggered entrances), spring tiers in
`foundations/springs.ts`. Use these; never write a duration or a transition in a feature.

## Extending the design system

A missing piece goes into the system once: the component in `primitives/` or `molecules/` with closed-set
props, its `INDEX.md` line, then use it. A new color or size is a token in `foundations/tokens.css`, in light and
dark. Lint enforces tokens, layers, wrapped libraries and the index.

Compound parts (`Card.Root`, `Tabs.Tab`) are exported as one object, so editing such a file reloads the page
instead of hot-swapping the component: expected, not a bug. A per-device choice is a `createStoredPreference`;
read it through a hook-named alias (`const useAccent = accent.use`), since the React Compiler takes `x.use()` for
React's `use()`. Never touch `localStorage` directly: `safeStorage` survives private mode.
