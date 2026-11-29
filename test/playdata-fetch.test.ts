import test from 'node:test';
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
