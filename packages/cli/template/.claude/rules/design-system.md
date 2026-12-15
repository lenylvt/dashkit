---
paths:
  - "**/src/web/**/*.tsx"
  - "**/src/web/**/*.css"
  - "**/src/web/design-system/**"
---

# Design system

- Never custom: a screen, feature or route only assembles design-system components through their props. It never
  styles its own control, surface, color, size, shadow or motion, and never imports a UI or effect library. When
  the system lacks something, add it there once (component, variant or token, with its `INDEX.md` line and a
  gallery demo), then use it; otherwise do without. There is no third option.
- `src/web/design-system/` is the source of truth. Read `INDEX.md` before building UI: what it does not list does
  not exist yet. Adding, renaming or removing a component updates its index line in the same change. Before adding
  a component and after a batch, check the system against this file (structure, naming, props, tokens, index,
  lint). When corrected on something these rules miss, write the rule here; a rule broken twice becomes a lint rule.
- Levels, imports only go down: `foundations/` → `primitives/` (generic, no product logic) → `molecules/` →
  `dashkit/` → `features/` → `routes/`. A component moves into the system once two unrelated features use it.
- Name a primitive for what it is (`Card`, never `PricingCardPro`). Every design decision is a prop with a closed set
  of values (`variant?: "primary" | "secondary"`), never a boolean or a free string; where two overlap, each index
  line says when to pick the other. Composable primitives export every part (`Card.Root` + `Card.Panel`).
- `className` on a primitive only places it (margin, width, flex or grid placement); a new look is a variant in its
  file. Change a primitive's file only when every use should change.
- Base UI, Motion and the icon libraries are imported only inside the system. Icons come from
  `foundations/icons.ts` (filled where a filled form exists, stroke 2 for line glyphs) and render through `<Icon>`.
  Third-party UI and effects get one wrapper component in the system, colored and timed by tokens, checked in light
  and dark. Effects (the `libraries-dev` skill): nothing for a wait under 2s; 2s or more, thinking orbs beside a
  label; over 3s, also a border beam on the element doing the work; one effect per area, never two on one element;
  liquid metal only on one headline, badge or selling CTA per page.
- Every value is a token (`foundations/tokens.css`): OKLCH palettes of 12 steps, and the semantic names components
  use: `bg-page` / `-surface` / `-fill`, `text-primary-` / `-secondary-` / `-tertiary-foreground`,
  `accent-*` (focus, active controls, primary actions; never body text), `danger-` / `success-` / `warning-text`,
  `shadow-border` / `-hairline` / `-popover`, `field-edge`, `icon-muted`, `radius-xs` to `-xl`, `h-control`,
  `size-icon`. Tailwind's palette and type scale are removed. No arbitrary values (`w-[37px]`), no `!`, no `dark:`
  at a call site, no template-literal class names: the token, or a new one in `tokens.css`.
- The brand is one hue: `--brand-*` from `--brand-hue` and `--brand-chroma`, recomputed by the accent people pick
  (`foundations/accent.ts`, `AccentPicker`); never write a brand color by hand. Every page sits in `PageLayout`,
  whose width people pick (`foundations/page-width.ts`); never a page's own `max-w-*`.
- Light and dark from the start: dark is its own palette under `.dark`, set by `applySystemTheme()`, never
  `prefers-color-scheme` in CSS; transitions are off while it flips.
- A ring or shadow sits outside its element's box, so a clipping parent cuts it (a cap or button losing its
  top and bottom edge). Never clip right at the edge of a part that has one: clip only the axis that needs it
  (`overflow-x-clip`) and leave the ring room (padding, or `-m-2` + `p-2` around it).
- Depth from layered shadows, not solid borders; a 1px `image-outline` on images. Nested radii are concentric
  (outer = inner + padding). Align optically: the icon side of a button gets less padding.
- Gradients stay rare and quiet: flat color by default, a gradient only between close tokens of one hue, one per
  screen (a component's own surface, defined once, excepted), in `oklab`. Never the "AI look": no purple-to-blue
  or neon pink, no gradient text on headings, no glowing blobs behind content, no rainbow or animated borders. A
  gradient used only as an animation mask (shimmer, skeleton sheen) is fine.
- Enter and exit of Base UI parts use `foundations/transitions.css` (`transition-popup`, `-tooltip`, `-dialog`,
  `-panel`, `-toast`, `-backdrop`, `-instant-in`); never a hand-written transition on a popup.
- Type: Open Runde for the interface, Geist Mono for code, self-hosted; `antialiased`, `font-synthesis: none`.
  Weights 400 text, 500 labels, buttons and selected items, 600 headings. Roles: `text-display` 28/34 (page title),
  `-title` 18/24, `-subtitle` 15/20, `-body` 14/20, `-caption` 13/18, `-micro` 12/16 (key caps, counters,
  badges), `-prose` 16/26 (reading). Three text colors, each 4.5:1 on its surfaces, plus `text-danger-text`; no
  opacity steps. Uppercase only on mono labels (`uppercase tracking-label`).
- Headings `text-balance`, short descriptions `text-pretty`, never on long prose; prose within 65ch in `.typeset`.
  Long words, links and IDs `break-words`; labels and badges never wrap. Fields are 16px on touch
  (`pointer-coarse:text-prose`) so iOS never zooms; never `maximum-scale=1`.
- Density: `DensityProvider` per region, default (36px controls, 16px icons) or compact (28px, 14px); buttons,
  inputs, select triggers and menu rows share `h-control`.
