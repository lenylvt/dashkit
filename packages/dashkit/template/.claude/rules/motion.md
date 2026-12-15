---
paths:
  - "**/src/web/**/*.tsx"
  - "**/src/web/**/*.css"
---

# Motion

- Less is more: animate only to explain a change (where something came from, where it went, what changed). What
  people do all day (context menus, ⌘K, hover) does not animate on open. Nothing animates on load unless it is the
  point; then `Enter.Group` / `Enter.Words`, a few groups 100ms apart.
- Durations come from the three spring tiers in `foundations/springs.ts`: `fast` (0.15s: tooltips, icon swaps,
  checks), `moderate` (0.25s: menus, tabs, toggles), `slow` (0.35s: dialogs, drawers, panels). Never a
  hand-written duration or an inline spring.
- Exits are quicker and quieter than entrances (`spring.<tier>.exit`): opacity with a 4px blur, scale 0.99.
- Animate only `transform`, `opacity`, `filter`, `clip-path` (a measured height through `Card.Panel
  resize="animate"` is the exception). Name the properties of a CSS transition, never `transition-all`.
- Popups use the `transition-*` utilities of `foundations/transitions.css`, never their own.
- Use the system's pieces: `Reveal` (skeleton → content), `Card.Panel resize="animate"` (content that changes
  size), `IconSwap` / `TextSwap` (a value that changes in place: Save → Saving… → Saved), `NumberChange`
  (changed digits only), `StepDialog` (height between steps), `ActivePill` (the pill that follows a tab).
- Reduced motion is respected: movement and scale go, opacity and color fades stay. CSS motion only under
  `motion-safe:`.
- Check an animation slowed down before calling it done. Names and recipes: the `transitions-dev` skill.
