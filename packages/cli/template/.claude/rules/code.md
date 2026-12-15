# Code, docs and git

- Group code by feature (what changes together lives together), not by file type; move it to a shared place only
  when a second feature needs it. One responsibility per file, named after its main export; split when a file does
  two things, not at a line count. No catch-all files (`utils`, `helpers`, `misc`): name the module for what it
  does (`format-date`).
- Names say what things are in the domain, never `data`, `item`, `temp`, `handleClick2`. Types `PascalCase`,
  functions and variables `camelCase`, booleans read as a question (`is/has/can/should`), constants
  `SCREAMING_SNAKE_CASE`. Files and folders kebab-case (except `src/web/routes/`, whose names are URLs); hooks `useX`.
- One source of truth for every shape that crosses a boundary (API, storage, forms, URL, third-party data): parse it
  once where it enters, then pass it typed. No `any`, `!` or `as` (except `as const`): handle the missing case.
- English everywhere (code, comments, commits, docs). Comment the why (a constraint, a workaround, a non-obvious
  choice), never the what. `/** */` only on public API. No commented-out code, no file header blocks;
  `TODO(<reason>)` only with its reason.
- A lint or compiler warning is a task: fix it before finishing. Ignore a rule only with the reason on the
  directive: `// oxlint-disable-next-line <rule> -- <reason>` (whole file: `/* oxlint-disable <rule> -- <reason> */`
  on line 1). Many reports of one rule describe the system: add the missing token or variant instead.
- Conventional Commits: `type(scope): subject`, imperative, lowercase, at most 72 chars, no period; types `feat fix
  refactor perf test docs style build ci chore revert`; `!` or `BREAKING CHANGE:` for breaking changes; scope = the
  feature folder; one logical change per commit. Never `--no-verify`: fix what the hook reports. A `/wish` run
  commits on its own branch as `wish(<slug>): …`; squash it into one Conventional Commit when merging. Files under
  `bench/` and `tests/locked/` are a wish's locked proof: never edit them; only a human approves a change.
- CHANGELOG.md comes from the commits, never by hand: `vp dlx git-cliff --bump -o CHANGELOG.md` at release, then tag
  `vX.Y.Z` (SemVer).
- README.md, in this order: one-line purpose, screenshot, Getting started (`vp install`, `vp dev`), Scripts, Project
  structure (top folders), Environment variables (point to `.dev.vars.example`), Deploy (`vp run deploy`). No badges.
- CLAUDE.md stays under 60 lines and holds only what is true of this project (map, terms, traps, decisions); update
  it in the change that makes it wrong. General rules live here, in `.claude/rules/`.
- Everything created outside the code is named `{{name}}-<purpose>` in kebab-case, the purpose saying what it holds
  (`{{name}}-db`, `{{name}}-cache-sessions`, `{{name}}-ci-deploy` for a token), the environment last
  (`{{name}}-db-staging`): Cloudflare resources, GitHub repositories, API keys and tokens, OAuth apps, webhooks, DNS
  records, Stripe products, email domains. Never a bare `db` or `api-key`. List what exists before creating one.
