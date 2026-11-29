// Shared local pre-push gate. CI remains the full check on the exact branch head.
import './node-version.ts'; // first: re-runs under the pinned Node
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import { acquireCheckSlot } from './check-queue.ts';
import { changeClass } from './ci/change-class.ts';
import { lostCharsInDiff } from './ci/lost-chars.ts';
import { affectedTests } from './ci/unit-select.ts';
import { testEnv } from './test-env.ts';

const scoped = process.argv.includes('--unit-only');
const [base = 'origin/main', head = 'HEAD'] = process.argv.slice(2).filter((a) => a !== '--unit-only');
const start = performance.now();
const elapsed = () => `${((performance.now() - start) / 1000).toFixed(2)}s`;
const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const files = new Set(
  [
    git('diff', '--no-renames', '--name-only', '-z', `${base}...${head}`),
    git('diff', '--no-renames', '--name-only', '-z', 'HEAD'),
    git('ls-files', '--others', '--exclude-standard', '-z'),
  ]
    .flatMap((s) => s.split('\0'))
    .filter(Boolean),
);
function run(label: string, args: string[], env?: NodeJS.ProcessEnv) {
  const { status, signal, error } = spawnSync(process.execPath, args, { stdio: 'inherit', env });
  if (status === 0) return;
  // Child diagnostics already went to the ship log. Keep the final line useful in the queue's console tail.
  fs.writeSync(2, `ship-check: ${label} failed (${error?.message ?? signal ?? `exit ${status}`})\n`);
  process.exit(status ?? 1);
}
// `npm run registry`, as CI's docs and registry jobs run it, on every diff: about 2s, and prose (must-read budgets, the
// live agent-calls table) breaks it as easily as code.
run('registry', ['dev/registry/check.ts', '--base', base]);
// A tracked file the ignore rules match was force-added: twice in November, proof stills under `.look/`. Proofs go
// beside their plan or report (docs/plans/<plan>/, docs/reports/), never under an ignored folder.
const ignored = git('ls-files', '-ci', '--exclude-standard', '-z').split('\0').filter(Boolean);
if (ignored.length) {
  console.error(
    `ship-check: tracked files under ignored paths; move them beside their plan or report:\n  ${ignored.join('\n  ')}`,
  );
  process.exit(1);
}
// Prose the branch adds with a "?" where ’ or × was lost on the way to the file (dev/ci/lost-chars.ts).
const added = [
  git('diff', '--no-renames', '-U0', `${base}...${head}`, '--', '*.md'),
  git('diff', '--no-renames', '-U0', 'HEAD', '--', '*.md'),
].join('\n');
const lost = lostCharsInDiff(added);
if (lost.length) {
  console.error(
    `ship-check: added prose lost a typographic character; write the file as UTF-8 and restore it:\n  ${lost.join('\n  ')}`,
  );
  process.exit(1);
}
// Docs-only (dev/ci/change-class.ts): the same fast checks as CI's docs job, no lint, typecheck or unit tests.
const levelSkipped = 'ship-check: level-check skipped (no level inputs changed)';
if (changeClass([...files]) === 'docs') {
  console.log(levelSkipped);
  // testEnv leaves out the hook's GIT_* variables; the gate's own git calls keep the hook's view.
  run(
    'docs tests',
    ['--test', '--test-timeout=5000', 'test/models.test.ts', 'test/change-class.test.ts'],
    testEnv().env,
  );
  console.log(`ship-check: docs only (${files.size} files), registry and agent checks; ${elapsed()}`);
  process.exit(0);
}
const { needsLevelCheck } = await import('./ci/level-select.ts');
function startLevelCheck() {
  const levelStart = performance.now();
  const npm = process.env.npm_execpath;
  const args = ['run', 'level-check'];
  const child = npm
    ? spawn(process.execPath, [npm, ...args])
    : spawn('npm', args, { shell: process.platform === 'win32' });
  const output: Buffer[] = [];
  child.stdout.on('data', (chunk: Buffer) => output.push(chunk));
  child.stderr.on('data', (chunk: Buffer) => output.push(chunk));
  child.on('error', (error) => output.push(Buffer.from(`${error}\n`)));
  return new Promise<{ status: number; seconds: string; output: Buffer[] }>((resolve) => {
    child.once('close', (status) => {
      const seconds = ((performance.now() - levelStart) / 1000).toFixed(2);
      resolve({ status: status ?? 1, seconds, output });
    });
  });
}

async function runCodeCheck(args: string[], env?: NodeJS.ProcessEnv) {
  const child = spawn(process.execPath, args, { stdio: 'inherit', env });
  const [status, signal] = await once(child, 'close');
  if (status !== 0) throw new Error(`${args[0]} failed (${signal ?? `exit ${status}`})`);
}

async function runCodeChecks() {
  const lint = [...files].filter((f) => /\.(?:ts|mts|cts|js|mjs|cjs)$/.test(f) && fs.existsSync(f));
  // Config/policy changes affect unchanged files too. Full lint stays cheap relative to build.
  const policy = [...files].some((f) => /^(dev\/lint\/|\.oxlint|lint-suppressions|package(?:-lock)?\.json)/.test(f));
  if (policy || lint.length) await runCodeCheck(['dev/lint/run.ts', ...(policy ? [] : lint)]);
  await runCodeCheck(['node_modules/typescript/bin/tsc', '-p', '.']);
  if (
    [...files].some((f) =>
      /^(src\/(content|prefab)\/|content\/built\/|dev\/(prefab|assets)\/|assets\/built\/manifest\.json|package\.json)/.test(
        f,
      ),
    )
  )
    await runCodeCheck(['dev/prefab/build.ts', '--check']);

  // The tests whose closure holds a changed file, plus the core: the same walk and core as CI's selection
  // (dev/ci/unit-select.ts), in the local unit run's settings below. CI runs the full suite for lockstep changes.
  const tests = scoped ? (process.env.UNIT_ONLY ?? '').split(/\s+/).filter(Boolean) : affectedTests([...files]);
  if (scoped) {
    // The opt-in never changes the hook's default affected selection. test-unit rejects an empty UNIT_ONLY.
    await runCodeCheck(['dev/test-unit.ts', '--ship']);
  } else if (tests.length) {
    // The unit run's settings: the rail audit off unless RAIL_AUDIT=1, as `npm run test:unit` runs.
    const { env, flags } = testEnv();
    await runCodeCheck(['--test', ...flags, ...tests], env);
  }
  return { lint: lint.length, tests: tests.length };
}

const release = process.env.CI === undefined ? await acquireCheckSlot() : undefined;
try {
  const level = needsLevelCheck([...files]) ? startLevelCheck() : undefined;
  if (!level) console.log(levelSkipped);
  let result: Awaited<ReturnType<typeof runCodeChecks>> | undefined;
  try {
    result = await runCodeChecks();
  } catch (error) {
    console.error(error);
    // Exit naturally so buffered output can drain even when stdout is redirected.
    process.exitCode = 1;
  } finally {
    // Reap npm and drain its output even if lint, types or tests failed first.
    if (level) {
      const { status, seconds, output } = await level;
      process.stdout.write(Buffer.concat(output));
      console.log(`ship-check: level-check ${status === 0 ? 'passed' : 'failed'}; ${seconds}s`);
      if (status !== 0 && !process.exitCode) process.exitCode = status;
    }
  }
  if (result && !process.exitCode) {
    const { lint, tests } = result;
    console.log(
      `ship-check: registry, ${lint} lint files, typecheck, ${tests} ${scoped ? 'selected' : 'affected'} tests; ${elapsed()}`,
    );
  }
} finally {
  release?.();
}
