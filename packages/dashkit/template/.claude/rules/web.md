---
paths:
  - "**/src/web/**"
---

# Web app

- `web` imports `api` only as `import type { AppType }`. API calls go through `api` from `web/lib/api.ts`
  (typed Hono client), wrapped in `readResponse(…)`; never a hand-written `fetch` URL.
- Server data is TanStack Query: one `queryOptions` factory per call in its feature, shared by the hook and the
  route `loader` (`context.queryClient.ensureQueryData`).
- Every mutation is optimistic through `useOptimisticMutation`: the screen changes at the click, rolls back with
  a toast and Retry on failure, then refetches. Skip it only when the client cannot guess the result (a payment,
  an upload); show progress on the button instead.
- Prefer Undo to a confirm dialog; confirm only what cannot be undone.
- Forms are `useAppForm` with the API route's Zod schema. Visible label on every field, `type`, `inputMode`,
  `autoComplete` set, submit enabled until the request starts, errors inline after submit, focus on the first
  invalid field, entered data kept, Enter submits.
- Pages: a route file under `routes/_app/` sets `staticData: { title, nav: { group, icon, hotkey } }` and renders
  a feature's page; the sidebar, breadcrumb, tab title and "G then <letter>" shortcut follow. Search params (filters,
  tab, page, query) are validated with Zod in `validateSearch`, so the URL holds the view.
- Every data view has four states: loading (skeleton shaped like the content, through `Reveal`), empty (says what
  belongs here and offers one action), error (what went wrong and a retry), filled.
- Records go in `DataTable` or `List` (virtualized past 100 rows), filtered by `FilterBar`, paged by
  `Pagination`; settings in `SettingsSection`; key numbers in `StatCard`; a task in steps in `StepDialog`; a
  lasting message in a `Banner`, the outcome of an action in a toast.
- Keyboard first: every action works without a mouse. App-wide shortcuts live in `app/app-hotkeys.ts`; page
  actions go in the command menu with `usePageCommands`. Escape steps back before it closes.
- Accessibility (WCAG 2.2 AA): semantic HTML first (`<button>` acts, `<a>` navigates, `<form>` around fields);
  icon-only buttons have an `aria-label`; decorative icons are hidden; color is never the only signal; focus is
  always visible; touch targets at least 44px.
- Copy: sentence case, buttons start with a verb and say what happens ("Delete invoice", never "OK"), "you" not "the
  user", smart quotes and apostrophes. A disabled control says why. Truncated text stays reachable.
- Numbers and dates go through `Intl` (`format-number`, `format-date`); changing numbers use tabular figures.
- Mobile first: works from 320px, no horizontal scroll, `h-dvh` never `h-screen`.
