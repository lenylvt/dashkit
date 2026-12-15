# DashKit

Full-stack dashboards on Cloudflare that are production-ready and agent-ready from the first commit.

![DashKit](docs/screenshot.png)

## Getting started

```bash
vp install
vp -C apps/www dev
```

To make a project with the CLI from this checkout: `vp -C packages/dashkit run build`, then
`node packages/dashkit/dist/cli.mjs init ../my-dashboard`.

## Scripts

| Command | What it does |
| --- | --- |
| `vp run -r check` | Format, lint and type-check every package |
| `vp run -r test` | Run every package's tests |
| `vp run -r build` | Build the site and the CLI |
| `vp -C packages/dashkit run e2e` | Create projects with the CLI and check, test and build each |

## Project structure

- `apps/www/`: the site, and the source of every component and add-on
- `packages/dashkit/`: the CLI, the registry build and the template of a new project

## Environment variables

The site's local secrets: `apps/www/.dev.vars.example`.

## Deploy

The site deploys like any DashKit project: `vp -C apps/www run deploy`.
