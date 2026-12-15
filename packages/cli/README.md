# dashkit-cli

Creates a dashboard on Cloudflare (React, Hono, D1, Vite+) and adds components and add-ons as you need them.

## Getting started

```sh
vp dlx dashkit-cli init acme-admin
cd acme-admin
vp dev
```

Needs [Vite+](https://viteplus.dev) (`vp`) and Node 22.18 or later. Without a terminal to ask in, pass the choices
as flags: `vp dlx dashkit-cli init acme-admin --yes --addons auth`.

## Commands

Inside a project the CLI is installed, so it runs as `vpx dashkit`:

- `vpx dashkit list`: every component and add-on.
- `vpx dashkit add <name…>`: installs them with their files, packages, bindings and secrets.
- `vpx dashkit add resource <name>`: a table, an API with tests and its list and record pages.
- `vpx dashkit info <name>`: what an item brings and needs.

Docs and source: https://github.com/lenylvt/dashkit
