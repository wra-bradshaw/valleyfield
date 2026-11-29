# valleyfield

Astro site deployed to Cloudflare Workers (static assets + `/api/contact` Worker endpoint with Cloudflare Email Service and Turnstile).

## Development

Enter the nix dev shell (node + pnpm), then:

```sh
pnpm install
cp .dev.vars.example .dev.vars
pnpm dev
```

Useful scripts:

- `pnpm test` — run unit tests (`node --test`)
- `pnpm lint` / `pnpm fix` — check/fix formatting and lint with Biome
- `pnpm build` — generate Wrangler types, run `astro check`, and build `dist/`
- `pnpm email:dev` — preview React Email templates

## Environment & Secrets

- **Build-time**: `PUBLIC_TURNSTILE_SITE_KEY` (see `.env.example`). In `pnpm dev`, Cloudflare's always-pass test site key is used automatically.
- **Runtime vars**: `SITE_URL`, `CONTACT_TO_EMAIL`, and `CONTACT_FROM_EMAIL` are configured in `wrangler.jsonc`.
- **Runtime secret**: `TURNSTILE_SECRET_KEY` (copy `.dev.vars.example` to `.dev.vars` locally; set in production with `wrangler secret put TURNSTILE_SECRET_KEY`).

## Deploy

```sh
pnpm deploy
```

Runs `pnpm build` and `wrangler deploy`. Run `wrangler login` once first.

The site is served at `valleyfield.<account>.workers.dev`. To serve it at `valleyfield.bradshaw.page` instead, move the zone to Cloudflare and add the `routes` entry noted in `wrangler.jsonc`.
