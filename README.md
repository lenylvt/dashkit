# DashKit

Full-stack dashboards on Cloudflare that are production-ready and agent-ready from the first commit.

![DashKit](docs/screenshot.png)

## Getting started

Create a dashboard (needs [Vite+](https://viteplus.dev)):

```bash
vp dlx dashkit-cli init acme-admin
```

Work on DashKit itself:

```bash
vp install
vp -C apps/www dev
```

`vp -C apps/www dev` serves the docs; `vp -C packages/kit dev` runs the kit itself, every component and add-on
wired into one app with its API. To make a project from this checkout: `vp -C packages/cli run build`, then
`node packages/cli/dist/cli.mjs init ../my-dashboard`.

## Scripts

| Command | What it does |
| --- | --- |
| `vp run -r check` | Format, lint and type-check every package |
| `vp run -r test` | Run every package's tests |
| `vp run -r build` | Build the docs, the kit and the CLI |
| `vp -C packages/cli run registry` | Rebuild the registry after a change in `packages/kit` |
| `vp -C packages/cli run e2e` | Create projects with the CLI and check, test and build each |

## Project structure

- `apps/www/`: the docs site (static): guide, add-ons, catalog and the gallery of every component
- `packages/kit/`: the source of every component, system and add-on, as one runnable DashKit app
- `packages/cli/`: the `dashkit` CLI (published as `dashkit-cli`), the registry build and the template of a new project

## Environment variables

The kit's local secrets: `packages/kit/.dev.vars.example`. The docs site has none.

## Deploy

The docs site is an assets-only Worker: `vp -C apps/www run deploy`. The kit is never deployed; projects made with
the CLI deploy with `vp run deploy`.
