// Cloudflare hosting for the static site: an assets-only Worker (no Worker code, so requests are free and never
// count against the Workers request quota). `npm run deploy:cloudflare` (dev/cloudflare/deploy.ts) builds dist/ and
// runs `cf deploy dist`, which reads this file for the Worker's name and asset routing. Headers and caching live in
// dev/cloudflare/_headers, copied into dist/ at deploy time so the GitHub Pages build is unchanged.
// A plain object rather than cf/config's defineConfig (which only returns its argument), so the repo needs no `cf`
// dependency. Why Cloudflare, and the domain switch: docs/hosting/cloudflare.md.
export default {
  worker: {
    name: 'boogle',
    compatibilityDate: '2026-11-01',
    assets: {
      // /atlas -> /atlas/, /about/index.html -> /about/ (GitHub Pages did the same with 301s).
      htmlHandling: 'auto-trailing-slash',
      // Unknown paths are real 404s: the game is one page with ?room= queries, not a client-routed SPA.
      notFoundHandling: 'none',
    },
  },
};
