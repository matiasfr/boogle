// Hold a site deploy until the room server its pages require is live (deploy.yml, before Cloudflare and Pages).
//
// A page admits play only on the exact server build it was built against (src/boot/release.ts, server/src/host/rooms.ts:
// no page may issue commands across an incompatible server boundary). The site publishes in about two minutes; Fly takes
// six to thirty. Published first, every fresh load of the new page waited behind "Updating Boogle…" for the whole server
// deploy (2 December 2026, #3187). So the site waits here instead, with the old site and old server still a matching pair.
// A commit that doesn't change the server finds its server build already live on the first probe.
//
//   node dev/site-gate.ts [dist]   writes deploy=true|false to $GITHUB_OUTPUT; exits 1 when the server never arrives
import { appendFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { waitForServerBuild } from './deploy-wait.ts';
import { isLaterOnMain } from './main-order.ts';

/** deploy-server.yml's two job limits (25 + 30 minutes) and five minutes of dispatch slack. */
export const SITE_GATE_MINUTES = 60;

type Version = { serverBuild?: unknown; server?: unknown };
type Options = Omit<Parameters<typeof waitForServerBuild>[1], 'readBuild' | 'waitMinutes'> & {
  readBuild: (server: string, timeoutMs: number) => Promise<unknown>;
  waitMinutes?: number;
};

/** Deploy this site now (the server it requires is live), or never (a newer server on main superseded it). */
export async function siteGate(version: Version, { readBuild, waitMinutes = SITE_GATE_MINUTES, ...rest }: Options) {
  const server = typeof version.server === 'string' ? version.server : '';
  const expected = typeof version.serverBuild === 'string' ? version.serverBuild : '';
  // Without both, the page has no release gate (src/boot/release.ts) and nothing to wait for.
  if (!server || !expected) return { deploy: true, notice: 'version.json names no server build; not waiting.' };
  const result = await waitForServerBuild(expected, {
    ...rest,
    waitMinutes,
    readBuild: (timeoutMs) => readBuild(server, timeoutMs),
  });
  if (result.superseded)
    // Deploying would publish pages that require an older server than the live one. The newer merge's own run
    // (queued behind this one in the pages group) publishes the pages that match it.
    return { deploy: false, notice: `Site deploy skipped. ${result.notice}` };
  return { deploy: true, notice: `Server build ${result.actual} is live at ${server}; deploying the site.` };
}

async function readServerBuild(server: string, timeoutMs: number) {
  const res = await fetch(new URL('/version', server), {
    cache: 'no-store',
    signal: AbortSignal.timeout(Math.ceil(timeoutMs)),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return ((await res.json()) as { build?: unknown }).build ?? '';
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] || 'dist';
  const version = JSON.parse(readFileSync(`${dir}/version.json`, 'utf8')) as Version;
  console.log(
    `Waiting up to ${SITE_GATE_MINUTES} minutes for ${String(version.server)}/version: ${String(version.serverBuild)}`,
  );
  const { deploy, notice } = await siteGate(version, { readBuild: readServerBuild, isLaterOnMain });
  console.log(process.env.GITHUB_ACTIONS === 'true' ? `::notice::${notice}` : notice);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `deploy=${deploy}\n`);
}
