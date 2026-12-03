# spechatch-site (`spechatch.dev`)

Official documentation and landing page for **[spechatch](https://github.com/ctasca/spechatch)**, built with [Astro Starlight](https://starlight.astro.build/) and deployed on **Cloudflare Workers Static Assets**.

## Local Development

```bash
npm install
npm run dev
```

## Production Build & Deploy

```bash
npm run build
npx wrangler deploy
```

Connected via Cloudflare Workers Git integration (`wrangler.jsonc` serves `./dist` with static assets and 404 handling).
