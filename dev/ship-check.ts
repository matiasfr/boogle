// Shared local pre-push gate. CI remains the full check on the exact branch head.
import './node-version.ts'; // first: re-runs under the pinned Node
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { changeClass } from './ci/change-class.ts';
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
function run(args: string[]) {
  execFileSync(process.execPath, args, { stdio: 'inherit' });
}
// Tests run in ./test-env.ts's environment, which leaves out the hook's GIT_* variables; this script's own git calls
// keep the hook's view.
function runTests(args: string[], env = testEnv().env) {
  execFileSync(process.execPath, ['--test', ...args], { stdio: 'inherit', env });
}
// `npm run registry`, as CI's docs and registry jobs run it, on every diff: about 2s, and prose (must-read budgets, the
// live agent-calls table) breaks it as easily as code.
run(['dev/registry/check.ts', '--base', base]);
// A tracked file the ignore rules match was force-added: twice in November, proof stills under `.look/`. Proofs go
// beside their plan or report (docs/plans/<plan>/, docs/reports/), never under an ignored folder.
const ignored = git('ls-files', '-ci', '--exclude-standard', '-z').split('\0').filter(Boolean);
if (ignored.length) {
  console.error(
    `ship-check: tracked files under ignored paths; move them beside their plan or report:\n  ${ignored.join('\n  ')}`,
  );
  process.exit(1);
}
// Docs-only (dev/ci/change-class.ts): the same fast checks as CI's docs job, no lint, typecheck or unit tests.
const levelSkipped = 'ship-check: level-check skipped (no level inputs changed)';
if (changeClass([...files]) === 'docs') {
  console.log(levelSkipped);
  runTests(['--test-timeout=5000', 'test/models.test.ts', 'test/change-class.test.ts']);
  console.log(`ship-check: docs only (${files.size} files), registry and agent checks; ${elapsed()}`);
  process.exit(0);
}
const { needsLevelCheck } = await import('./ci/level-select.ts');
if (needsLevelCheck([...files])) {
  const levelStart = performance.now();
  const npm = process.env.npm_execpath;
  const args = ['run', 'level-check'];
  const result = npm
    ? spawnSync(process.execPath, [npm, ...args], { stdio: 'inherit' })
    : spawnSync('npm', args, { stdio: 'inherit', shell: process.platform === 'win32' });
  const seconds = ((performance.now() - levelStart) / 1000).toFixed(2);
  console.log(`ship-check: level-check ${result.status === 0 ? 'passed' : 'failed'}; ${seconds}s`);
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
} else console.log(levelSkipped);
const lint = [...files].filter((f) => /\.(?:ts|mts|cts|js|mjs|cjs)$/.test(f) && fs.existsSync(f));
// Config/policy changes affect unchanged files too. Full lint stays cheap relative to build.
const policy = [...files].some((f) => /^(dev\/lint\/|\.oxlint|lint-suppressions|package(?:-lock)?\.json)/.test(f));
if (policy || lint.length) run(['dev/lint/run.ts', ...(policy ? [] : lint)]);
run(['node_modules/typescript/bin/tsc', '-p', '.']);
if (
  [...files].some((f) =>
    /^(src\/(content|prefab)\/|content\/built\/|dev\/(prefab|assets)\/|assets\/built\/manifest\.json|package\.json)/.test(
      f,
    ),
  )
)
  run(['dev/prefab/build.ts', '--check']);

// The tests whose closure holds a changed file, plus the core: the same walk and core as CI's selection
// (dev/ci/unit-select.ts), in the local unit run's settings below. A lockstep diff still runs only these here; CI runs
// the full suite for it.
const tests = scoped ? (process.env.UNIT_ONLY ?? '').split(/\s+/).filter(Boolean) : affectedTests([...files]);
if (scoped) {
  // The opt-in never changes the hook's default affected selection. test-unit rejects an empty UNIT_ONLY.
  run(['dev/test-unit.ts', '--ship']);
} else if (tests.length) {
  // The unit run's settings (./test-env.ts): the rail audit off unless RAIL_AUDIT=1, as `npm run test:unit` runs.
  const { env, flags } = testEnv();
  runTests([...flags, ...tests], env);
}
console.log(
  `ship-check: registry, ${lint.length} lint files, typecheck, ${tests.length} ${scoped ? 'selected' : 'affected'} tests; ${elapsed()}`,
);
