import test from 'node:test';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { playdata } from '../dev/playtest/fetch.ts';

test('guest lists request server filtering and tolerate an older server ignoring it', async (t) => {
  const oldToken = process.env.REPORT_TOKEN;
  process.env.REPORT_TOKEN = 'test-only';
  t.after(() => {
    if (oldToken === undefined) delete process.env.REPORT_TOKEN;
    else process.env.REPORT_TOKEN = oldToken;
  });
  const rows = [{ meta: { bot: true } }, { meta: { bot: false } }, { meta: null }];
  const paths: string[] = [];
  t.mock.method(globalThis, 'fetch', (url: string) => {
    paths.push(new URL(url).search);
    return Promise.resolve(Response.json(rows));
  });
  const server = playdata();
  assert.deepEqual(await server.list({ excludeBots: true }), rows.slice(1));
  assert.deepEqual(await server.list(), rows);
  assert.deepEqual(paths, ['?limit=200&bots=0', '?limit=200']);
});

test('playtest can open an exact guest ID printed by its guest list', () => {
  const id = 'review-guest-001';
  const preload = `
    const guest = { id: '${id}', first: '2026-01-01T00:00:00Z', last: '2026-01-01T00:00:01Z', card: 'railway', bytes: 1 };
    const bots = Array.from({ length: 200 }, (_, i) => ({ ...guest, id: 'bot-run-' + i, meta: { bot: true } }));
    globalThis.fetch = async (input) => {
      const url = new URL(input);
      if (url.pathname === '/playdata/${id}') process.exit(0);
      if (url.pathname !== '/playdata') throw Error(url.pathname);
      return Response.json(url.searchParams.get('bots') === '0' ? [guest] : bots);
    };
  `;
  const run = (args: string[]) =>
    spawnSync(
      process.execPath,
      ['--import', 'data:text/javascript,' + encodeURIComponent(preload), 'dev/playtest/cli.ts', ...args],
      { encoding: 'utf8', env: { ...process.env, REPORT_TOKEN: 'test-only' } },
    );
  const listing = run([]);
  assert.match(listing.stdout, /review-guest-001/);
  const exact = run([id, '--solo', '--no-map']);
  assert.equal(exact.status, 0, exact.stderr);
});
