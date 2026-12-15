---
paths:
  - "**/src/web/**/*.tsx"
  - "**/src/web/**/*.css"
---

# Motion

- Less is more: animate only to explain a change (where something came from, where it went, what changed). What
  people do all day does not animate on open (context menus and ⌘K appear at once and only fade out; hover is
  instant). No entrance on every block, never two motions competing; when unsure, leave it out.
- Motion (`m.*` through `LazyMotion`) only inside the design system, on the three tiers of `foundations/springs.ts`,
  never a hand-written duration or inline spring; the bigger the thing, the slower: `fast` (0.15s: tooltips, icon
  swaps, checks), `moderate` (0.25s: dropdowns, menus, tabs, toggles), `slow` (0.35s: dialogs, drawers, panels).
  Springs never bounce; chart springs go through `useChartSpring`.
- Exits are an ease-out tween one step quicker (`spring.<tier>.exit`) and quieter: opacity with a 4px blur, scale
  0.99, a shorter distance. Small things scale from 0.97, large from 0.99. Travel 4px for text, 8px for pages,
  8–32px for UI, up to 70% of its size for a panel, always toward where it came from (origin-aware).
- Animate only `transform`, `opacity`, `filter`, `clip-path`; a measured height (`useMeasure`, `Card.Panel
  resize="animate"`) and the Sidebar's collapse are the exceptions. Name a CSS transition's properties, never
  `transition-all`; CSS transitions for interactions (they reverse mid-way), keyframes only for one-off sequences.
- `AnimatePresence` children have unique keys; `mode="popLayout"` to cross-fade in place; an element with a
  `layoutId` stays outside it. A 1–2px jitter gets `will-change-transform`. Never read the DOM per frame.
- Reduced motion (`MotionConfig reducedMotion="user"` at the root; CSS motion only under `motion-safe:`): movement
  and scale go, opacity and color fades stay.
- Use the system's pieces, named after transitions.dev (skills `transitions-dev` to build, `transitions-polish` to
  tune): Tooltip and Menu dropdown (origin-aware, from 0.97; tooltip delayed ~400ms, instant for a neighbour),
  Modal (from 0.99, `slow`, steps cross-fade while the height animates: `StepDialog`), Panel reveal, Page
  side-by-side (8px), Tabs sliding (`ActivePill`), Accordion, Card resize (`Card.Panel resize="animate"` on every
  panel whose content changes), Skeleton loader and reveal (`Reveal`: 1s pulse, 400ms cross-fade with a 2px blur;
  never a spinner alone, never a swap without the fade), Split and stagger (`Enter.Group` 100ms apart, `Enter.Words`
  80ms; only a hero, an empty-state headline or a first step), Toast and Banner stacking (three visible at most),
  Text and Icon swap (`TextSwap`, `IconSwap`: Save → Saving… → Saved without changing width), Success and Checkbox
  check, Error state shake (with the inline error), Notification badge, Number subtle change (`NumberChange`),
  Toggle, Learn more hover.
- Effects only when asked or for one key moment, never on routine actions: confetti, like, 3D tilt, avatar group,
  card stack, drag and drop morph, number pop-in, spinning counter, delete dissolve, texts reveal. AI surfaces only
  where an agent works: thinking states, streaming text, shimmer on "working…" labels, `transitions-ui-generation`.
- Drag (swipe rows, sheets): Motion `drag` on one axis, `dragConstraints`, `dragElastic` 0.05,
  `dragMomentum={false}`, snap points by a distance threshold at drag end, `touch-action` set.
- Check an animation slowed down, frame by frame, before calling it done: speed hides flaws.
