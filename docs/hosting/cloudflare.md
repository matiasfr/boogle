# Hosting boogle.club on Cloudflare

Status (2 December 2026): **prepared, not switched.** boogle.club is still served by GitHub Pages through
Squarespace DNS. The same build runs on Cloudflare at the test address <https://boogle.boogle-club.workers.dev/>,
and a pending Cloudflare zone for boogle.club holds every record the switch needs. Registration stays at Squarespace.
The room server (Fly, `boogle-server.fly.dev`) is unchanged.

## What runs where

- **Site:** an assets-only Cloudflare Worker named `boogle` (Workers static assets, Free plan). No Worker code runs,
  so static requests are free and don't count against the Workers request quota. Config: `cloudflare.config.ts`
  (name, trailing-slash handling, real 404s); headers and caching: `dev/cloudflare/_headers`.
- **Why not R2 + a Worker** (Twin Turbo's setup): that exists for files over the 25 MiB static-asset limit. Boogle's
  build is about 490 files and 16 MB, the largest 3.3 MB (Rapier WASM), far inside the limits (20,000 files,
  25 MiB each). No server routes are needed either: rooms live on Fly.
- **Deploys:** `npm run deploy:cloudflare` builds as `deploy.yml` does (base `/`, the production room server, the
  client build id) and runs `cf deploy dist` (Cloudflare's `cf` CLI, pinned in `dev/cloudflare/deploy.ts`).
  `-- --skip-build` deploys the current `dist/`, `-- --dry-run` uploads nothing. In CI, `deploy.yml` runs the same
  script after the Pages upload and the site gate (`dev/site-gate.ts`: it waits until the room server's `/version`
  reports the `serverBuild` these pages require, so no page goes live before its server) once the repo has the `CLOUDFLARE_ACCOUNT_ID` variable and `CLOUDFLARE_API_TOKEN`
  secret; until then the step is skipped and nothing changes.

## What changes for players

| | GitHub Pages (today) | Cloudflare |
| --- | --- | --- |
| Hashed files (`/assets/*.js`, `.wasm`, `.glb`, ...) | `max-age=600`: every returning visit after 10 minutes revalidates them | `max-age=31536000, immutable`: kept a year, never revalidated (new builds get new names) |
| Pages, `sw.js`, `version.json`, manifest | `max-age=600` | revalidated on every load (`max-age=0, must-revalidate`, with ETags), so a deploy is seen at once |
| Compression | gzip | brotli (Rapier WASM 1.16 MB to 1.11 MB on the wire); glTF models via a zone compression rule (below) |
| HTTPS | redirect only, no HSTS | redirect plus `Strict-Transport-Security` (1 year, no subdomains), TLS 1.2 minimum, HTTP/3 |
| `www` | 301 to the apex | 301 to the apex (zone redirect rule, keeps path and query) |
| Cross-origin isolation | impossible (Pages sets no custom headers) | two commented lines in `_headers` when shared memory is needed (`docs/plans/architecture.md`) |

The service worker (`src/boot/sw-worker.ts`) is unchanged: it precaches the first files and serves later loads from
its cache, so the longer HTTP caching mostly helps the files it leaves lazy and players whose worker was evicted.

Known differences: trailing-slash redirects (`/atlas` to `/atlas/`) are 307 instead of 301. Unknown paths return an
empty 404 instead of GitHub's 404 page. On workers.dev, `.glb` models are sent uncompressed (464 KB instead of 71 KB
for the hero clips) because Cloudflare doesn't compress `model/gltf-binary` by default. The zone has a compression
rule for that type, which applies on boogle.club once the zone is active; check it after the switch (below).

## Testing the workers.dev address

It boots and plays, but the room server only accepts browser origins in its `ALLOWED_ORIGINS` Fly secret
(boogle.club, www and localhost today), so on the test address account calls and the room WebSocket are refused
(403). After the switch the origin is `https://boogle.club` again, so the server needs no change. To play
multiplayer on the test address too, add `https://boogle.boogle-club.workers.dev` to that secret's existing list
(`fly secrets set`, which restarts the server).

Verified 2 December 2026 (headless Chromium, desktop 1280x720 and a 390x844 touch phone viewport, room
`smoke-cf-N`, the page's server calls bridged through Node with `Origin: https://boogle.club` to stand in for the
switch): WebGPU boot to interactive and room joined in about 11 s in both, the same as boogle.club; WebSocket
traffic both ways; no console errors and no 4xx/5xx from the site; the service worker activated and served 360
files on reload; an AudioContext running after the first tap. `dev/live-smoke.ts --url` passes the site checks
(version.json, HTML build, server build) and stops at the expected 403.

## The switch (owner)

The zone `boogle.club` is in the Cloudflare account as a pending full zone on the Free plan. It already has:

| Record | Value | Why |
| --- | --- | --- |
| `boogle.club` (Worker custom domain) | the `boogle` Worker | the site; replaces GitHub's four A records |
| `www` CNAME (proxied) | `boogle.club` | answered by the www-to-apex 301 rule |
| `boogle.club` TXT | `v=spf1 -all` | copied: no mail is sent from this domain |
| `_dmarc` TXT | `v=DMARC1; p=reject; sp=reject; adkim=s; aspf=s` | copied: reject spoofed mail |
| `_domainkey` TXT | `v=DKIM1; p=` | copied: no DKIM keys |

Squarespace's zone had nothing else (no MX, CAA, verification or other subdomains; queried at nsa1.squarespacedns.com
and public DNS). Zone settings: Always Use HTTPS on, minimum TLS 1.2, the www redirect rule and the glTF compression
rule.

**DNSSEC is on at the registry** (a DS record at .club, key tag 12260, from Squarespace's signing). Changing
nameservers while that DS is published would make boogle.club fail to resolve for validating resolvers. So:

1. In Squarespace, **Domains, boogle.club, DNS, DNSSEC: turn it off.** Wait until the DS record is gone at the
   registry (`https://rdap.org/domain/boogle.club` shows `"delegationSigned": false`), then wait one more hour (the
   DS record's TTL).
2. In Squarespace, **Domains, boogle.club, DNS, Nameservers: use custom nameservers**, replacing the four
   `nsa*.squarespacedns.com` with exactly:
   - `aarav.ns.cloudflare.com`
   - `cecelia.ns.cloudflare.com`
3. Wait for Cloudflare to mark the zone active (minutes to a few hours; email). Load <https://boogle.club/> and
   <https://www.boogle.club/>, and check the compression rule: `curl -sI -H 'Accept-Encoding: br, gzip'
   https://boogle.club/assets/<a .glb file>` shows `content-encoding`.
4. Turn DNSSEC back on: Cloudflare dashboard, boogle.club, DNS, Settings, Enable DNSSEC; paste the DS record it shows
   into Squarespace's DNSSEC panel. If Squarespace doesn't accept a DS record with custom nameservers, leave DNSSEC
   off; the site works the same without it.
5. Let main deploy to Cloudflare: create an API token (dashboard, My Profile, API Tokens, "Edit Cloudflare Workers"
   template, this account only), then `gh secret set CLOUDFLARE_API_TOKEN` and
   `gh variable set CLOUDFLARE_ACCOUNT_ID --body <account id>`. Until then the site only changes on
   `npm run deploy:cloudflare`. Do this before or right after step 2 so no merge is left behind.
6. Optional, later: in the repo's Pages settings, remove the custom domain once Cloudflare has served a few days; the
   `deploy.yml` Pages steps can then go.

Rolling back is step 2 in reverse (Squarespace's own nameservers), with DNSSEC handled the same way.
