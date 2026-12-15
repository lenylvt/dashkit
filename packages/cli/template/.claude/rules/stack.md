---
paths:
  - "**/package.json"
  - "**/vite.config.ts"
  - "**/tsconfig*.json"
  - "**/cloudflare.config.ts"
  - "**/pnpm-workspace.yaml"
  - "**/.github/**"
  - "**/.vite-hooks/**"
---

# Stack and tooling

- One full-stack app on one stack; never swap a piece unless asked (no Next.js, React Router, Express, Yup, React Hook
  Form, shadcn/ui, Radix, Hugeicons, react-hotkeys-hook, Sonner, the Framer Motion package, Vercel…):
  - UI: React with the React Compiler (no hand-written `useMemo` / `useCallback`), TanStack Router, Query, Form,
    Virtual and Hotkeys, Tailwind CSS v4 + Base UI behind the design system, Lucide icons (filled from
    `lucide-extended-react`, line glyphs from `lucide-react`), Motion through `LazyMotion`.
  - API: Hono on Cloudflare Workers, Better Auth, Drizzle ORM on D1. Everywhere: Zod, TypeScript strict, Vite+.
- Vite+ (`vp`) runs Vite, Rolldown, Oxlint, Oxfmt and Vitest. Never add ESLint, Prettier, Jest, Webpack, Husky,
  lint-staged or commitlint. Docs: https://viteplus.dev/llms-full.txt
- Commands: `vp install`, `vp add <pkg>`, `vp dev`, `vp build`, `vp test`, `vp check`, `vp run <script>`, `vpx <bin>`
  for a binary installed here (cf, drizzle-kit), `vp dlx <pkg>` for one that is not (git-cliff). pnpm sits
  underneath; never npm, npx or yarn (the hook blocks them). Deploy: `vp run deploy`.
- All tool config lives in `vite.config.ts`: no `.oxlintrc.json`, `.prettierrc`, `.lintstagedrc`. Formatting is
  Oxfmt's default; never configure it. Lint = `@cloudflare/oxlint-config` + outtrue `strict` and `opinionated` (minus
  `no-comments`, since comments say why) + the design-system rules of outtrue `all` + ours last; what each rule
  fails on: `node_modules/outtrue/README.md`. A rule that does not fit is turned off there with a comment saying why.
  Keep oxlint at the version vite-plus bundles: a newer one cannot load `vite.config.ts`.
- Git hooks are Vite+ hooks in `.vite-hooks/` (`"prepare": "vp config"`): pre-commit runs `vp staged` and rejects a
  disable without a reason; commit-msg rejects anything but Conventional Commits. Tests run in CI, not in hooks.
- `.claude/hooks/vite-plus.sh` runs on every edit (fix, lint with warnings denied, disable reasons) and before Bash
  (blocks npm/npx/yarn, `--no-verify`, `wrangler`, a `cf … create` without the project prefix); on Stop it runs
  `vp check`. When it reports, fix the cause.
- Cloudflare is driven by `vpx cf` and the typed `cloudflare.config.ts`; never Wrangler or a `wrangler.jsonc`. Docs
  show Wrangler commands: translate them with `vpx cf cli search "<task>"` and `--help`, never from memory;
  `--dry-run` a risky one. `vp run cf-typegen` after editing the config (CI runs it too).
- Add a package only when a feature needs it, at a stable version; the dashkit registry (`vpx dashkit add`) first.
