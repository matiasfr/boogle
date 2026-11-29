// Browserless live deployment probe. Only its smoke room is writable; no world edits or real rooms.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { appendFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { WS_PROTOCOL, roomUrl, decode, encode, type WireMsg } from '../src/net/ws-wire.ts';
import { isClientBuildCommit } from './client-build.ts';
import { smokeBudget, supersededPagesNotice, supersededServerNotice, waitForServerBuild } from './deploy-wait.ts';

const args = process.argv.slice(2);
// Reuse the server's pinned ws dependency; its Origin option matches a real site's upgrade.
const WebSocket = createRequire(new URL('../server/package.json', import.meta.url))(
  'ws',
) as typeof import('ws').WebSocket;
const option = (name: string) => {
  const i = args.indexOf(name);
  return i < 0 ? undefined : args[i + 1];
};
const site = new URL(option('--url') || 'https://boogle.club/');
const expected = option('--build');
const inActions = process.env.GITHUB_ACTIONS === 'true';
const start = performance.now();
const sockets: import('ws').WebSocket[] = [];
const { waitMinutes, scriptMinutes } = smokeBudget(process.env.SMOKE_WAIT_MODE);
// Leave two minutes beyond the identity wait for assets and the room round-trip.
const deadline = setTimeout(() => {
  console.error(`FAIL live smoke exceeded ${scriptMinutes} minutes`);
  process.exit(1);
}, scriptMinutes * 60_000);
async function get(url: URL, contentType: RegExp, timeoutMs = 5000) {
  const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(Math.ceil(timeoutMs)) });
  assert.equal(res.status, 200, `${url}: HTTP ${res.status}`);
  assert.match(res.headers.get('content-type') || '', contentType, `${url}: content type`);
  return res;
}
type Version = { build: string; serverBuild: string; server: string; world: string };
async function readVersion() {
  return (await (await get(new URL('version.json', site), /application\/json/)).json()) as Version;
}
async function readServerBuild(server: string, timeoutMs?: number) {
  const data = (await (await get(new URL('/version', server), /application\/json/, timeoutMs)).json()) as {
    build?: unknown;
  };
  return data.build ?? '';
}
function isLaterOnMain(expected: string, live: string) {
  const main = 'refs/remotes/origin/main';
  const git = (...args: string[]) =>
    spawnSync('git', args, {
      encoding: 'utf8',
      timeout: 30_000,
      maxBuffer: 64 * 1024 * 1024,
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
    });
  const inOrder = () => {
    const result = git('rev-list', '--first-parent', main);
    if (result.status !== 0) return false;
    const commits = result.stdout.trim().split(/\r?\n/);
    const liveIndex = commits.indexOf(live);
    return liveIndex >= 0 && liveIndex < commits.indexOf(expected);
  };
  // Fetch into the tracking ref even when both objects were already present locally.
  return inOrder() || (git('fetch', '--no-tags', 'origin', `+refs/heads/main:${main}`).status === 0 && inOrder());
}
function reportSuperseded(notice: string) {
  console.log(inActions ? `::notice::${notice}` : notice);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'superseded=true\n');
}
function pagesNotice(expectedBuild: string, live: unknown) {
  return supersededPagesNotice(
    expectedBuild,
    live,
    (ancestor, descendant) => isLaterOnMain(ancestor, descendant) && isClientBuildCommit(descendant),
  );
}
function pagesSuperseded(expectedBuild: string, live: unknown) {
  const notice = pagesNotice(expectedBuild, live);
  if (notice) reportSuperseded(notice);
  return Boolean(notice);
}
async function noticeAfterRoomFailure(version: Version, server: string) {
  // Probe independently so an unavailable or unverifiable Pages response cannot hide a newer server.
  const pages = await readVersion()
    .then((live) => pagesNotice(version.build, live.build))
    .catch(() => undefined);
  return (
    pages ??
    (await readServerBuild(server)
      .then((live) => supersededServerNotice(version.serverBuild, live, isLaterOnMain))
      .catch(() => undefined))
  );
}
async function connect(server: string, room: string, version: Version) {
  const id = randomBytes(8).toString('hex');
  const token = randomBytes(32).toString('hex');
  const guest = await fetch(new URL('/account/guest', server), {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', Origin: site.origin },
    body: '{}',
    signal: AbortSignal.timeout(5000),
  });
  assert.equal(guest.status, 200, 'smoke guest registration');
  const ws = new WebSocket(
    roomUrl(server, room, { self: id, b: version.build, serverBuild: version.serverBuild, world: version.world }),
    WS_PROTOCOL,
    { origin: site.origin },
  );
  sockets.push(ws);
  ws.once('open', () => ws.send(encode({ t: 'auth', token })));
  const messages: WireMsg[] = [];
  let failure = '';
  ws.addEventListener('message', (event) => {
    const m = decode(event.data);
    if (m) messages.push(m);
  });
  ws.addEventListener('error', () => {
    failure = 'WebSocket error';
  });
  ws.addEventListener('close', (event) => {
    failure = `WebSocket closed ${event.code}: ${event.reason}`;
  });
  async function wait(predicate: (m: WireMsg) => boolean) {
    const until = performance.now() + 5000;
    while (performance.now() < until) {
      if (failure) throw new Error(failure);
      if (messages.some((m) => m.t === 'bye')) throw new Error(`server refused the room: ${JSON.stringify(messages)}`);
      const found = messages.find(predicate);
      if (found) return found;
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    throw new Error(`WebSocket timed out: ${JSON.stringify(messages.map((m) => m.t))}`);
  }
  const welcome = await wait((m) => m.t === 'welcome');
  assert.equal(welcome.v, 1);
  await wait((m) => m.t === 'list' && m.last === true);
  return { id, ws, wait };
}
async function smoke() {
  const version = await readVersion();
  if (args.includes('--build') && pagesSuperseded(expected ?? '', version.build)) return;
  assert.equal(typeof version.build, 'string');
  const html = await (await get(site, /text\/html/)).text();
  assert.ok(html.includes(`name="boogle-build" content="${version.build}"`), 'HTML and version.json build agree');
  const assets = [...html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="([^"]+)"[^>]*>/g)]
    .map((m) => new URL(m[1]!, site))
    .filter((u) => /\.(?:js|css)$/.test(u.pathname));
  assert.ok(
    assets.some((u) => u.pathname.endsWith('.js')),
    'HTML has an entry script',
  );
  await Promise.all(
    assets.map(async (url) => {
      assert.equal(url.origin, site.origin, 'entry asset is same-origin');
      const res = await get(url, url.pathname.endsWith('.css') ? /text\/css/ : /(?:javascript|ecmascript)/);
      assert.ok((await res.arrayBuffer()).byteLength > 0, `${url}: nonempty`);
    }),
  );
  const server = option('--server') || version.server;
  assert.ok(server, 'version.json names the deployed WebSocket server');
  assert.ok(version.serverBuild, 'version.json names the expected server source commit');
  // Server and Pages deploy independently, and the server usually lands last. serverBuild is the last commit that
  // touched the server, so a Pages-only push expects the build already live and passes on the first poll; a server
  // push waits here for deploy-server. A newer server on main can supersede that deploy.
  console.log(
    `Waiting up to ${waitMinutes} minutes for ${server}/version: expected server source commit ${version.serverBuild}`,
  );
  const serverBuild = await waitForServerBuild(version.serverBuild, {
    waitMinutes,
    isLaterOnMain,
    readBuild: (timeoutMs) => readServerBuild(server, timeoutMs),
  });
  if (serverBuild.superseded) {
    reportSuperseded(serverBuild.notice);
    return;
  }
  if (pagesSuperseded(version.build, (await readVersion()).build)) return;
  // Seven isolated rooms bound stored-room growth and never touch boogle or a friend's room.
  const room = `smoke-node-${new Date().getUTCDay()}`;
  // A server restart (a deploy landing just after the identity check) drops sockets or stalls the relay. One retry on
  // fresh sockets covers that; after a second failure, look for a superseding deployment.
  async function roundTrip() {
    const a = await connect(server, room, version);
    const b = await connect(server, room, version);
    // A cosmetic action traverses the real room relay, then B acknowledges through that same relay.
    const send = (ws: import('ws').WebSocket) => ws.send(encode({ t: 'm', d: { t: 'honk', v: 0 } }));
    const honkFrom = (id: string) => (m: WireMsg) =>
      m.t === 'm' && m.from === id && (m.d as { t?: string } | null)?.t === 'honk';
    send(a.ws);
    await b.wait(honkFrom(a.id));
    send(b.ws);
    await a.wait(honkFrom(b.id));
  }
  try {
    await roundTrip();
  } catch (error) {
    console.warn('WARN room round-trip failed once, retrying after a restart pause:', String(error));
    for (const ws of sockets.splice(0)) ws.terminate();
    await new Promise((resolve) => setTimeout(resolve, 8000));
    try {
      await roundTrip();
    } catch (retryError) {
      const notice = await noticeAfterRoomFailure(version, server);
      if (!notice) throw retryError;
      reportSuperseded(notice);
      return;
    }
  }
  if (pagesSuperseded(version.build, (await readVersion()).build)) return;
  console.log(
    `PASS live smoke: Pages ${version.build}; server ${serverBuild.actual}; ${assets.length} entry assets; ${room} action round-trip; ${((performance.now() - start) / 1000).toFixed(2)}s`,
  );
}

try {
  await smoke();
} catch (error) {
  console.error('FAIL live smoke:', error);
  process.exitCode = 1;
} finally {
  for (const ws of sockets) ws.terminate();
  clearTimeout(deadline);
}
