// Integration check for deployment races against real Git history and loopback HTTP.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, mkdtempDisposableSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const smoke = fileURLToPath(new URL('../../dev/live-smoke.ts', import.meta.url));
const run = promisify(execFile);
test('Smoke handles supersession before and during room checks', { timeout: 60_000 }, async (t) => {
  const scratch = fileURLToPath(new URL('../../.look/', import.meta.url));
  mkdirSync(scratch, { recursive: true });
  const temporary = mkdtempDisposableSync(join(scratch, 'smoke-review-'));
  t.after(() => temporary.remove());
  const cwd = temporary.path;
  const git = (...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  git('init', '-q', '-b', 'main');
  git('config', 'user.name', 'Smoke test');
  git('config', 'user.email', 'smoke@example.test');
  git('remote', 'add', 'origin', '.');
  function commit(file: string) {
    writeFileSync(join(cwd, file), 'test');
    git('add', file);
    git('commit', '-qm', file);
    return git('rev-parse', 'HEAD');
  }
  const expected = commit('index.html');
  const newer = commit('fixture.ts');
  let livePages = expected;
  let liveServer = newer;
  let roomRace: 'server' | 'unproven' | undefined;
  let serverProbes = 0;
  let roomRequests = 0;
  const server = createServer((request, response) => {
    switch (request.url) {
      case '/version.json':
        if (roomRace && roomRequests > 0) {
          response.writeHead(503).end();
          break;
        }
        response.writeHead(200, { 'Content-Type': 'application/json' });
        response.end(JSON.stringify({ build: livePages, serverBuild: expected, server: url }));
        break;
      case '/':
        response.writeHead(200, { 'Content-Type': 'text/html' });
        response.end(`<meta name="boogle-build" content="${expected}"><script src="/entry.js"></script>`);
        break;
      case '/entry.js':
        response.writeHead(200, { 'Content-Type': 'text/javascript' });
        response.end('export {};');
        break;
      case '/version':
        serverProbes++;
        if (!roomRace && liveServer === expected) livePages = newer;
        response.writeHead(200, { 'Content-Type': 'application/json' });
        response.end(JSON.stringify({ build: liveServer }));
        break;
      default:
        roomRequests++;
        if (roomRace) liveServer = roomRace === 'server' ? newer : feature;
        response.writeHead(roomRequests === 1 ? 502 : 503).end();
    }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => {
    server.close();
  });
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const url = `http://127.0.0.1:${address.port}`;
  const output = join(cwd, 'github-output');
  for (const kind of ['server', 'Pages']) {
    git('update-ref', 'refs/remotes/origin/main', expected);
    writeFileSync(output, '');
    const inActions = kind === 'server';
    const { stdout } = await run(process.execPath, [smoke, '--url', url, '--build', expected], {
      cwd,
      env: { ...process.env, GITHUB_ACTIONS: String(inActions), GITHUB_OUTPUT: 'github-output' },
      timeout: 10_000,
    });
    assert.equal(
      stdout.trimEnd().split(/\r?\n/).at(-1),
      `${inActions ? '::notice::' : ''}Smoke superseded: expected ${kind} build ${expected}; live ${kind} build ${newer} is a strict descendant.`,
    );
    assert.equal(readFileSync(output, 'utf8'), 'superseded=true\n');
    assert.equal(git('rev-parse', 'origin/main'), newer);
    liveServer = expected;
  }
  assert.equal(serverProbes, 2);
  assert.equal(roomRequests, 0);
  const docs = commit('release notes.md');
  git('switch', '-qc', 'feature', expected);
  const feature = commit('feature.ts');
  git('switch', '-q', 'main');
  for (const [wanted, live] of [
    [newer, expected],
    [expected, docs],
    [expected, feature],
    [expected, unknownPages],
  ] as const) {
    livePages = live;
    writeFileSync(output, '');
    await assert.rejects(
      run(process.execPath, [smoke, '--url', url, '--build', wanted], {
        cwd,
        env: { ...process.env, GITHUB_OUTPUT: 'github-output' },
      }),
      {
        code: 1,
        stderr: new RegExp(`expected ${wanted}, found ${live}; could not prove a newer client build on origin/main`),
      },
    );
    assert.equal(readFileSync(output, 'utf8'), '');
  }
  // Skip only the room retry's restart pause in the child. Keep both HTTP attempts and their deadlines.
  const skipRestartPause =
    'const timer = setTimeout; globalThis.setTimeout = (fn, ms, ...args) => timer(fn, ms === 8000 ? 0 : ms, ...args);';
  for (const scenario of ['server', 'unproven'] as const) {
    roomRace = scenario;
    roomRequests = 0;
    livePages = expected;
    liveServer = expected;
    writeFileSync(output, '');
    const probe = run(
      process.execPath,
      [
        '--import',
        'data:text/javascript,' + encodeURIComponent(skipRestartPause),
        smoke,
        '--url',
        url,
        '--build',
        expected,
      ],
      {
        cwd,
        env: { ...process.env, GITHUB_ACTIONS: 'false', GITHUB_OUTPUT: 'github-output' },
        timeout: 20_000,
      },
    );
    if (scenario === 'server') {
      assert.ok(
        (await probe).stdout.includes(
          `Smoke superseded: expected server build ${expected}; live server build ${newer} is a strict descendant.`,
        ),
      );
      assert.equal(readFileSync(output, 'utf8'), 'superseded=true\n');
    } else {
      await assert.rejects(probe, {
        code: 1,
        stderr: /FAIL live smoke: AssertionError .*smoke guest registration[\s\S]*503 !== 200/,
      });
      assert.equal(readFileSync(output, 'utf8'), '');
    }
    assert.equal(roomRequests, 2);
  }
});

const unknownPages = 'e'.repeat(40);
