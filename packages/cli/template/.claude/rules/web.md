---
paths:
  - "**/src/web/**"
---

# Web app

- Structure: `app/` (entry, providers, `app-hotkeys.ts`), `design-system/`, `dashkit/` (the systems), `routes/`
  (thin: load data, render a feature's page), `features/<feature>/` (components, hooks, queries, forms, tests;
  `index.ts` is its public API, the only barrel allowed), `lib/` (`api.ts`, `auth.ts`: plumbing for 2+ features).
- API calls go through `api` from `web/lib/api.ts` (the typed `hc<AppType>` client) wrapped in `readResponse(…)`;
  never a hand-written `fetch` URL.
- Server data is TanStack Query: one hook per call in its feature (`use-invoices.ts`), each query a `queryOptions`
  factory (`invoicesQuery(filters)`) shared by the hook and the route `loader`
  (`context.queryClient.ensureQueryData`, context typed by `RouterContext`).
- Every mutation is optimistic through `useOptimisticMutation`: it cancels the related queries, snapshots and writes
  the expected result (a temporary id for a new record), restores the snapshot with an error toast and Retry on
  failure, then invalidates so the server's truth wins. Skip it only when the client cannot guess the result (a
  payment, a server-computed value): show progress on the button. Prefer Undo to a confirm dialog; confirm only
  what cannot be undone.
- Forms are `useAppForm` (TanStack Form) with the API route's own Zod schema. A visible label on every field;
  `type`, `inputMode`, `autoComplete` set; paste never blocked; submit enabled until the request starts, then it
  shows progress; errors checked on submit, inline under the field with `aria-invalid` + `aria-describedby`; focus
  on the first invalid field; entered data kept; Enter submits; the next input focused after a step.
- Pages: a route under `routes/_app/` sets `staticData: { title, nav: { group, icon, hotkey } }`; the sidebar,
  breadcrumb, tab title and "G then <letter>" shortcut follow. Search params (filters, tab, page, query) are
  validated with Zod in `validateSearch`, so the URL holds the view and reload or share keeps it.
- Every page sits in `AppShell` and `DashboardPage` (PageHeader inside `PageLayout`). Records go in `DataTable`
  (sort in the URL, selection, a menu per row) or `List`, narrowed by `FilterBar` and paged by `Pagination`;
  past ~100 rows they render through TanStack Virtual. Settings in `SettingsSection`, key numbers in `StatCard`, a
  task in steps in `StepDialog`, a lasting message in a `Banner`, the outcome of an action in a toast.
- Every data view designs four states: loading (a skeleton shaped like the content, through `Reveal`, no layout
  shift), empty (says what belongs here and offers one action), error (what went wrong and a Retry), filled.
- Every action answers within 100ms: pressed state, optimistic update, then a toast (`role="status"`; `role="alert"`
  only for urgent errors) for async outcomes. Hover is instant and only on devices that hover.
- Keyboard first: every action works without a mouse. App-wide shortcuts live in `app/app-hotkeys.ts`, registered
  with `useHotkey`: "G then <letter>" to navigate, `Mod+<key>` (one the browser does not own) for actions, `Mod+K`
  for the command menu; page actions join it with `usePageCommands`. Show a shortcut with `<Shortcut>` and put
  `aria-keyshortcuts` on its control. Escape steps back before it closes.
- Accessibility (WCAG 2.2 AA): semantic HTML first (`<button>` acts, `<a>` navigates, `<form>` around fields), ARIA
  only when HTML cannot say it. Visible `:focus-visible` rings in the accent; only `tabindex` 0 or -1. Icon-only
  buttons have an `aria-label` naming the action; decorative icons and images are hidden (`aria-hidden`, `alt=""`);
  color is never the only signal; text contrast at least 4.5:1. Live updates go through an always-mounted
  `role="status"` region. Reduce Motion is respected.
- Mobile first: works from 320px, no horizontal scroll, `h-dvh` never `h-screen`. Hit areas at least 24px, 44px on
  touch (`pointer-coarse:`), grown with an `after:` pseudo-element, never overlapping a neighbour's.
- Copy: short, specific, sentence case. Buttons start with a verb and say what happens ("Delete invoice", never "OK"
  or "Submit"), the same "next" label through a flow, toggles named for their on state, "you" not "the user", links
  that say where they go, smart punctuation. A disabled control says why (tooltip or helper text). Truncated text
  stays reachable. Every route sets its title. Text selection off on controls (`select-none`), on for content.
- Numbers and dates go through `Intl` in the user's locale (`format-number`, `format-date`); numbers that change or
  line up use `tabular-nums`.
- Before saying a new screen is done, run the `better-interface` skill and fix what it ranks high; before a commit
  that touches UI, `interface-review`. Look at it on `vp dev` at 390 and 1280 wide, light and dark, and run
  `.claude/skills/dashkit/find-clipped-rings.js` in the page (it must return `[]`); say what was seen and what is
  unverified.
