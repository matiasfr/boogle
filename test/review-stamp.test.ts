// The review trigger (dev/review-stamp.ts): source under the review paths needs a review, and so does a sim, net or
// server test whose assertions changed; imports, skip conditions and verbatim moves are the orchestrator's to read.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { reviewVerdicts, type FileChange } from '../dev/review-stamp.ts';
import { scratchRepo } from './helpers/scratch-git.ts';

const ROOT = path.resolve(import.meta.dirname, '..');

test('CI unit selection starts before npm ci', () => {
  const cleanCheckout = `
    import { registerHooks, isBuiltin } from 'node:module';
    registerHooks({ resolve(specifier, context, nextResolve) {
      if (!isBuiltin(specifier) && !specifier.startsWith('.') && !specifier.startsWith('file:')) {
        throw new Error('package unavailable before npm ci: ' + specifier);
      }
      return nextResolve(specifier, context);
    } });
  `;
  const output = execFileSync(
    process.execPath,
    ['--import', 'data:text/javascript,' + encodeURIComponent(cleanCheckout), 'dev/ci/unit-select.ts'],
    { cwd: ROOT, input: '', encoding: 'utf8' },
  );
  assert.match(output, /unit_full=true/);
});

const patch = (file: string, minus: string[], plus: string[], opts: { added?: boolean; deleted?: boolean } = {}) =>
  [
    `--- ${opts.added ? '/dev/null' : `a/${file}`}`,
    `+++ ${opts.deleted ? '/dev/null' : `b/${file}`}`,
    '@@ -1 +1 @@',
    ...minus.map((l) => `-${l}`),
    ...plus.map((l) => `+${l}`),
  ].join('\n');
const SIM_TEST = "import { railway } from '../src/sim/railway.ts';\n";
const change = (file: string, minus: string[], plus: string[], text = SIM_TEST, opts = {}): FileChange => ({
  file,
  patch: patch(file, minus, plus, opts),
  text,
});
const verdict = (...changes: FileChange[]) =>
  reviewVerdicts(changes).map((v) => `${v.review ? 'review' : 'read'} ${v.file}: ${v.rule.split(' (')[0]}`);

test('desync/save-loss paths always need review; standalone sim/ecs/world refactors are read until paired with wire, save, golden or assertion changes', () => {
  for (const f of [
    'src/net/ws-wire.ts',
    'server/src/server.ts',
    'src/ecs/world.ts',
    'src/ecs/schema.ts',
    'src/world/sync.ts',
    'src/world/namespace.ts',
    'src/world/rules/roster.ts',
  ])
    assert.deepEqual(verdict(change(f, ['a'], ['b'], '')), [
      `review ${f}: source or wire under a desync/save-loss review path`,
    ]);
  for (const f of ['src/sim/railway-queries-works.ts', 'src/ecs/index.ts', 'src/world/railway-jump.ts'])
    assert.deepEqual(verdict(change(f, ['a'], ['b'], '')), [`read ${f}: query or refactor under a review path`]);
  assert.deepEqual(
    verdict(change('src/sim/a.ts', ['a'], ['b'], ''), change('test/fixtures/railway-golden.json', ['1'], ['2'], '')),
    ['review src/sim/a.ts: source under a review path', 'review test/fixtures/railway-golden.json: assertion change'],
  );
  const binaryTrace: FileChange = {
    file: 'server/test/fixtures/world-host-trace.jsonl.gz',
    patch:
      'diff --git a/server/test/fixtures/world-host-trace.jsonl.gz b/server/test/fixtures/world-host-trace.jsonl.gz\n' +
      'Binary files a/server/test/fixtures/world-host-trace.jsonl.gz and b/server/test/fixtures/world-host-trace.jsonl.gz differ',
    text: '',
  };
  assert.deepEqual(verdict(change('src/sim/a.ts', ['a'], ['b'], ''), binaryTrace), [
    'review src/sim/a.ts: source under a review path',
    'review server/test/fixtures/world-host-trace.jsonl.gz: assertion change',
  ]);
  assert.deepEqual(
    verdict(
      change('src/sim/a.ts', ['a'], ['b'], ''),
      change('test/railway.test.ts', ['  assert.equal(x, 1);'], ['  assert.equal(x, 2);']),
    ),
    ['review src/sim/a.ts: source under a review path', 'review test/railway.test.ts: assertion change'],
  );
  assert.deepEqual(
    verdict(change('server/Dockerfile', ['a'], ['b'], ''), change('src/features/x.ts', ['a'], ['b'], '')),
    [],
  );
  assert.deepEqual(verdict(change('src/sim/README.md', ['a'], ['b'], '')), []);
});

test('timeout-only test edits (inline or standalone line, with optional comments) are read, not review; mixed timeout + skip still requires review', () => {
  const added = change(
    'test/return-presence.test.ts',
    ["test('reloads cleanly', async () => {"],
    ['// slow under full-machine load', "test('reloads cleanly', { timeout: 20_000 }, async () => {"],
  );
  assert.deepEqual(verdict(added), ['read test/return-presence.test.ts: tests only: comment, timeout']);
  const standalone = change('test/railway-install.test.ts', [], ['  { timeout: 1200000 },']);
  assert.deepEqual(verdict(standalone), ['read test/railway-install.test.ts: tests only: timeout']);
  const raised = change(
    'server/test/host.test.ts',
    ["test('syncs', { timeout: 5000 }, async () => {"],
    ["test('syncs', { timeout: 30_000 }, async () => {"],
    '',
  );
  assert.deepEqual(verdict(raised), ['read server/test/host.test.ts: tests only: timeout']);
  const mixed = change(
    'test/railway.test.ts',
    ["test('runs', () => {"],
    ["test('runs', { timeout: 20_000, skip: true }, () => {"],
  );
  assert.equal(reviewVerdicts([mixed])[0]!.review, true);
  const standaloneWithAssertion = change(
    'test/railway-install.test.ts',
    ['  assert.equal(ok, true);'],
    ['  { timeout: 1200000 },', '  assert.equal(ok, false);'],
  );
  assert.equal(reviewVerdicts([standaloneWithAssertion])[0]!.review, true);
});

test('a changed assertion in a sim test needs review, and the rule names the line', () => {
  const [v] = reviewVerdicts([change('test/railway.test.ts', ['  assert.equal(x, 3);'], ['  assert.equal(x, 4);'])]);
  assert.equal(v!.review, true);
  assert.match(v!.rule, /assertion change \(first: - assert\.equal\(x, 3\);\)/);
});

test('import bindings, comments and a removed skip alone are the orchestrator to read', () => {
  const c = change(
    'test/railway.test.ts',
    ["import { a } from './helpers/rail.ts';", "test('trains run', { skip: SLOW }, () => {", 't.skip();'],
    ["import { a, b } from './helpers/rail.ts';", '// slow on a loaded Mac', "test('trains run', () => {"],
  );
  assert.deepEqual(verdict(c), ['read test/railway.test.ts: tests only: comment, import, skip removed']);
});

// The review's cases (11 November).
test('a return with a todo comment is an assertion change, not a skip', () => {
  const [v] = reviewVerdicts([change('server/test/host.test.ts', [], ['  return; // todo: flaky on CI'], '')]);
  assert.equal(v!.review, true);
  assert.match(v!.rule, /assertion change \(first: \+ return; \/\/ todo: flaky on CI\)/);
});

test('adding a skip to a sim test needs review: it turns coverage off', () => {
  for (const [minus, plus] of [
    [["test('trains run', () => {"], ["test('trains run', { skip: process.env.CI }, () => {"]],
    [[], ['  t.skip();']],
    [[], ['  if (slow) t.skip();']],
    [[], ['  if (slow) return t.todo();']],
    [[], ["if (slow) test.skip('trains run', () => {});"]],
    [[], ["if (slow) it.skip('trains run', () => {});"]],
    [[], ["if (slow) describe.skip('railway', () => {});"]],
    [["test('trains run', () => {"], ["test.skip('trains run', () => {"]],
  ]) {
    const [v] = reviewVerdicts([change('test/railway.test.ts', minus!, plus!)]);
    assert.equal(v!.review, true, plus!.join());
    assert.match(v!.rule, /adds a skip/, plus!.join());
  }
});

test('inline skip text in comments and strings is not a skip call', () => {
  for (const line of [
    'assert.ok(ready); // if (slow) t.skip()',
    'assert.ok(ready); /* if (slow) t.skip() */',
    'assert.equal(message, "if (slow) return t.skip()");',
    'assert.equal(message, `if (slow) return t.skip()`);',
    'if (slow) helper.test.skip();',
  ]) {
    const [v] = reviewVerdicts([change('test/railway.test.ts', [], [line])]);
    assert.match(v!.rule, /assertion change/, line);
  }
  const line = 'if (slow) t.skip();';
  for (const text of [`/*\n${line}\n*/\n${SIM_TEST}`, `const example = \`\n${line}\n\`;\n${SIM_TEST}`]) {
    const edit = change('test/railway.test.ts', [], [line], text);
    edit.patch = edit.patch.replace('+1 @@', '+2 @@');
    const [v] = reviewVerdicts([edit]);
    assert.match(v!.rule, /assertion change/, text);
  }
});

test('skip detection keeps nested template expressions executable and masks their literal text', () => {
  const file = 'test/railway.test.ts';
  for (const [line, rule] of [
    ['const text = `outer ${t.skip()}`;', /adds a skip/],
    ['const text = `outer ${ { value: `inner ${t.skip()}` } } tail`;', /adds a skip/],
    ['const text = `outer \\${t.skip()} ${ { value: `inner t.skip()` } } tail t.skip()`;', /assertion change/],
  ] as const) {
    const [v] = reviewVerdicts([change(file, [], [line], `${line}\n${SIM_TEST}`)]);
    assert.match(v!.rule, rule, line);
  }
});

test('an import whose module changed needs review (a fake swapped in for the real server)', () => {
  const [v] = reviewVerdicts([
    change(
      'server/test/host.test.ts',
      ["import { createService } from '../src/server.ts';"],
      ["import { createService } from './fixtures/fake-server.ts';"],
      '',
    ),
  ]);
  assert.equal(v!.review, true);
  assert.match(v!.rule, /an import's module changed/);
});

test('lines moved out of a test into a non-test file are not a move', () => {
  const line = '  assert.equal(railCounts(w).logs, 4);';
  const [v] = reviewVerdicts([change('test/railway.test.ts', [line], []), change('dev/sim/notes.ts', [], [line], '')]);
  assert.equal(v!.review, true);
});

test('test helpers and fixtures count, and so does a test reaching the sim through a helper', () => {
  assert.equal(
    reviewVerdicts([change('test/helpers/fuzz.ts', ['const STRIDE = 1;'], ['const STRIDE = 16;'], '')])[0]!.review,
    true,
  );
  assert.equal(reviewVerdicts([change('test/fixtures/railway-m12-trace.json', ['1'], ['2'], '')])[0]!.review, true);
  // test/railway-set-down.test.ts imports only ./helpers/rail.ts, which reaches src/sim.
  const viaHelper = change(
    'test/railway-set-down.test.ts',
    ['  assert.ok(a);'],
    ['  assert.ok(b);'],
    "import { x } from './helpers/rail.ts';\n",
  );
  assert.deepEqual(reviewVerdicts([viaHelper]), [], 'without a checkout to walk, only its own imports count');
  assert.equal(reviewVerdicts([viaHelper], ROOT)[0]!.review, true);
});

test('new tests reaching review paths only through client code are read unless review source or fixtures change', () => {
  const repo = scratchRepo('review-stamp-client-');
  try {
    repo.write('src/features/hud.ts', "export { a } from '../world/query.ts';\n");
    repo.write('src/world/query.ts', 'export const a = 1;\n');
    const file = 'test/hud.test.ts';
    const source = "import { a } from '../src/features/hud.ts';\n";
    const removed = change(file, ['assert.deepEqual(a, wire.p);'], [], source);
    assert.equal(reviewVerdicts([removed], repo.dir)[0]?.review, true, 'removing an assertion needs review');
    const added = change(file, [], ['assert.equal(a, 2);'], source, { added: true });
    assert.equal(reviewVerdicts([added], repo.dir)[0]?.review, false);
    for (const companion of ['src/world/query.ts', 'test/fixtures/golden.json']) {
      assert.equal(reviewVerdicts([added, change(companion, ['1'], ['2'], '')], repo.dir)[0]?.review, true);
    }
    const direct = { ...added, text: "import { a } from '../src/world/query.ts';\n" };
    const binary = { ...added, patch: 'Binary files a/test/hud.test.ts and b/test/hud.test.ts differ\n', text: '' };
    for (const c of [direct, binary]) {
      assert.equal(reviewVerdicts([c], repo.dir)[0]?.review, true);
    }
    for (const line of [
      "test.skip('hud', () => {});",
      "it.skip('hud', () => {});",
      't.skip();',
      '{ skip: true },',
      "test('hud // variant', { skip: true }, () => {});",
    ]) {
      assert.equal(reviewVerdicts([change(file, [], [line], source, { added: true })], repo.dir)[0]?.review, true);
    }
    for (const line of [
      "// test('hud', { skip: true }, () => {});",
      "test('hud', { skip: false }, () => {});",
      "test('hud', () => {});// { skip: true }",
    ]) {
      assert.equal(reviewVerdicts([change(file, [], [line], source, { added: true })], repo.dir)[0]?.review, false);
    }
    const blockComment = change(file, [], ['/*', "test.skip('hud', () => {});", '*/'], source, { added: true });
    assert.equal(reviewVerdicts([blockComment], repo.dir)[0]?.review, false);
  } finally {
    repo.remove();
  }
});

// One stamp covers every classed file once anything needs review: a test line added after the review changes it.
test('the stamp covers read files beside reviewed ones', () => {
  const repo = scratchRepo('review-stamp-');
  const cli = (...a: string[]) =>
    execFileSync(
      process.execPath,
      [path.join(ROOT, 'dev/review-stamp.ts'), repo.dir, '--no-fetch', '--base', 'base', ...a],
      {
        encoding: 'utf8',
        env: repo.env,
      },
    ).trim();
  try {
    repo.write('src/world/sync.ts', 'export const a = 1;\n');
    repo.write(
      'server/test/host.test.ts',
      "import { a } from '../../src/world/sync.ts';\ntest('a', () => {\n  assert.ok(a);\n});\n",
    );
    repo.git('add', '-A');
    repo.git('commit', '-qm', 'base');
    repo.git('branch', 'base');
    repo.write('src/world/sync.ts', 'export const a = 2;\n');
    repo.write(
      'server/test/host.test.ts',
      "import { a, b } from '../../src/world/sync.ts';\ntest('a', () => {\n  assert.ok(a);\n});\n",
    );
    repo.git('commit', '-qam', 'reviewed');
    const reviewed = cli('--id');
    assert.match(reviewed, /^[0-9a-f]{12}$/);
    // Still only a `read` change to the test (an import binding and a comment), yet the stamp moves.
    repo.write(
      'server/test/host.test.ts',
      "import { a, b, c } from '../../src/world/sync.ts';\n// flaky\ntest('a', () => {\n  assert.ok(a);\n});\n",
    );
    repo.git('commit', '-qam', 'after the review');
    assert.match(cli('--files'), /^read server\/test\/host\.test\.ts: tests only/m);
    assert.notEqual(cli('--id'), reviewed);
  } finally {
    repo.remove();
  }
});

test('a helper moved verbatim from a test into a helper file is read, not reviewed', () => {
  const body = ['function seed() {', '  return railwayAtQ4();', '}'];
  const helper = "import { railwayAtQ4 } from '../../src/sim/railway-seed-route.ts';\n";
  const moved = verdict(change('test/railway.test.ts', body, []), change('test/helpers/rail.ts', [], body, helper));
  assert.deepEqual(moved, [
    'read test/railway.test.ts: tests only: moved lines',
    'read test/helpers/rail.ts: tests only: moved lines',
  ]);
});

test('a new or deleted sim test needs review; a test that loads no review path gets no verdict', () => {
  assert.deepEqual(verdict(change('test/railway-new.test.ts', [], ['x'], SIM_TEST, { added: true })), [
    'review test/railway-new.test.ts: a new test file',
  ]);
  assert.deepEqual(verdict(change('test/railway-old.test.ts', ['x'], [], SIM_TEST, { deleted: true })), [
    'review test/railway-old.test.ts: a deleted test file',
  ]);
  assert.deepEqual(verdict(change('test/models.test.ts', ['a'], ['b'], "import x from '../dev/models.ts';\n")), []);
});

test('server and net tests count whatever they import', () => {
  for (const f of ['server/test/room-close.test.ts', 'dev/peer-test/ws-railway.ts'])
    assert.equal(reviewVerdicts([change(f, ['  assert.ok(a);'], ['  assert.ok(b);'], '')])[0]!.review, true, f);
});
