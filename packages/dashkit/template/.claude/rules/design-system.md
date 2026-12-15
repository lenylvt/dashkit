---
paths:
  - "**/src/web/**/*.tsx"
  - "**/src/web/**/*.css"
  - "**/src/web/design-system/**"
---

# Design system

- `src/web/design-system/` is the system and its source of truth. Read `INDEX.md` first. Adding, renaming or
  removing a component updates its index line in the same change (lint checks it).
- Levels, imports only go down: `foundations/` → `primitives/` → `molecules/` → `dashkit/` → `features/` →
  `routes/`. A component moves into the system once two unrelated features use it.
- Base UI, Motion and the icon libraries are imported only inside the design system. Icons come from
  `foundations/icons.ts` (filled where a filled form exists) and render through `<Icon>`.
- Name a primitive for what it is (`Card`). Every design decision is a prop with a closed set of values
  (`variant?: "primary" | "secondary"`), never a boolean or a free string. Composable primitives export every part.
- `className` on a primitive only places it (margin, width, flex or grid placement). A new look is a variant.
- Every value is a token (`foundations/tokens.css`): `bg-page` / `bg-surface` / `bg-fill`, `text-primary-`,
  `-secondary-`, `-tertiary-foreground`, `accent-*` (focus, active, primary actions; never body text),
  `danger-` / `success-` / `warning-text`, `shadow-border`, `radius-*`, `h-control`, `size-icon`. Tailwind's
  palette and type scale are removed. No arbitrary values (`w-[37px]`), no `!`, no `dark:` at a call site, no
  template-literal class names.
- Type roles: `text-display` (page title), `-title`, `-subtitle`, `-body`, `-caption`, `-micro`, `-prose`.
  Weights 400 text, 500 labels and buttons, 600 headings. Headings `text-balance`, short descriptions
  `text-pretty`; labels and badges never wrap. Prose sits in `.typeset`, within 65ch.
- Depth comes from layered shadows (`shadow-border`), not solid borders. Nested radii are concentric
  (outer = inner + padding). The icon side of a button gets less padding.
- Light and dark are two palettes under `.dark`, switched by the theme foundation, never `prefers-color-scheme`.
- Gradients stay rare and quiet, between close tokens of one hue; never neon, gradient text or glowing blobs.
- Density: `DensityProvider` sets default (36px controls) or compact (28px) per region.
