# {{title}}

A dashboard on Cloudflare Workers: React and Hono in one Worker, built with DashKit and Vite+.

## Getting started

```sh
vp install
cp .dev.vars.example .dev.vars   # then fill in the values it asks for
vp dev
```

## Scripts

- `vp dev`: the app and the API on one port.
- `vp check`: format, lint and types. `vp test`: the tests. `vp build`: the production build.
- `vp run cf-typegen`: the `Env` type, after editing `cloudflare.config.ts`.
- `vpx dashkit list`, `vpx dashkit add <name>`: components and add-ons.
- `vp run deploy`: build and deploy the Worker.

## Project structure

- `src/web/`: the React app (design system, systems, routes, features).
- `src/api/`: the Hono API, one folder per feature.
- `src/shared/`: Zod schemas and tables both sides use.
- `.claude/`: rules, hooks and skills for Claude Code.

## Environment variables

Listed with what each one is for in `.dev.vars.example`. Production secrets:
`vpx cf workers secrets update <NAME> --worker {{name}}`.

## Deploy

`vp run deploy`. The first deploy creates the resources the bindings name (`{{name}}-db`, `{{name}}-files`…). Apply
D1 migrations before it: `vpx cf d1 migrations apply <database-id> --dir migrations` (`vpx cf d1 list` shows the id).

From CI: add the secret `CLOUDFLARE_API_TOKEN` (a token named `{{name}}-ci-deploy`) and the variables
`CLOUDFLARE_ACCOUNT_ID` and `D1_DATABASE_ID`; each push to `main` that passes then migrates and deploys. Every
upload also gets its own preview URL.
