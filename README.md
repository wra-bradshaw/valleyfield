# valleyfield

Astro site deployed to Cloudflare Workers as static assets.

## Development

Enter the nix dev shell (node LTS + pnpm), then:

```sh
pnpm install
pnpm dev
```

## Deploy

```sh
pnpm deploy
```

That runs `astro check && astro build` and then `wrangler deploy`, which
uploads `dist/` as static assets to the `valleyfield` Worker. Run
`wrangler login` once first.

The site is served at `valleyfield.<account>.workers.dev`. To serve it at
`valleyfield.bradshaw.page` instead, move the zone to Cloudflare and add the
`routes` entry noted in `wrangler.jsonc`.
