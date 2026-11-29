// npm run review-stamp -- <worktree> [--id] [--files] [--no-fetch] [--base <ref>]
// Which files of a branch need an independent review, and the fingerprint that review names (owner, 28 November,
// docs/decisions-process.md#d-2026-11-28-faster-reviews and #d-2026-11-28-process-audit-six-fixes):
// - Always `review`: files that can directly desync players or lose saves (`server/src/`, `src/net/`, `src/ecs/world.ts`,
//   `src/ecs/schema.ts`, and wire, sync, replication, namespace or rule-registration files under `src/world/`).
// - Conditionally `review`: `src/sim/`, `src/ecs/` and other `src/world/` source files when the branch also alters
//   `WORLD_NS`, a golden/fixture, wire/save/server code, or a review-path test assertion; otherwise `read` (a pure
//   query or refactor with goldens and WORLD_NS unchanged — the orchestrator reads it and ships with --orchestrator-read).
// - Review-path tests: `read` when the diff only touches import bindings (same module), comments, `{ timeout }` options,
//   a removed skip or lines moved verbatim between test files; `review` on any other assertion change or added skip.
// - New top-level unit tests reaching review source only indirectly through client code are `read` when review source and
//   fixtures are unchanged. Added skips and binary test changes still require review.
// The stamp: `git patch-id --stable` of the branch's diff from its merge base with origin/main, restricted to the files
// the gate classed (`review` and `read`) when any needs review, first 12 hex. Line numbers are not part of a patch id, so rebasing onto main commits that touch other
// files keeps it; any change to those files' diff (a fix pushed after the review) changes it. Prints each file with the
// rule that fired and the stamp; --id prints the stamp alone (empty when nothing needs review); --files prints one
// `review <file>: <rule>` or `read <file>: <rule>` line per file, for dev/ship-queue.sh, which recomputes the stamp and
// refuses a --reviewed note that does not start with it.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSync } from 'oxc-parser';
import { importClosure, isDocs, relativeLoads } from './ci/change-class.ts';
import { walk } from './scan/parse.ts';

/** Lockstep, wire and server source: the one review list (dev/ci/unit-select.ts and dev/ship-queue.sh read it here). */
export const REVIEW_PATHS = ['src/sim', 'src/net', 'src/world', 'src/ecs', 'server/src'] as const;

const underReview = (f: string) => REVIEW_PATHS.some((p) => f === p || f.startsWith(`${p}/`));
/** Files that can directly desync players or lose saves: always require an independent review. */
const alwaysReviewSource = (f: string) =>
  f === 'server/src' ||
  f.startsWith('server/src/') ||
  f === 'src/net' ||
  f.startsWith('src/net/') ||
  f === 'src/ecs/world.ts' ||
  f === 'src/ecs/schema.ts' ||
  f.startsWith('src/world/rules/') ||
  /^src\/world\/(?:namespace|railway-namespace|railway-wire|sync|server-ops|railway-server|game-world|.*replicate.*)\.ts$/.test(
    f,
  );
const isGoldenOrFixture = (f: string) => /(?:^|\/)test\/fixtures\//.test(f);
// Tests and the harnesses that assert: unit tests and their helpers, the server tests, the net test.
const isTest = (f: string) => /(?:^|\/)test\/|\.test\.ts$/.test(f) || f.startsWith('dev/peer-test/');

export type FileChange = { file: string; patch: string; text: string };
export type Verdict = { file: string; review: boolean; rule: string };

const reviewHarness = (f: string) => /^(?:server\/|dev\/peer-test\/|test\/(?:helpers|fixtures)\/)/.test(f);
const binaryTestChange = (patch: string) => /^(?:Binary files |GIT binary patch$)/m.test(patch);

// Treat tests importing shared assertion helpers as before. The relaxed case is a unit test whose review-source
// dependency comes through client code. Without a checkout, only the file's own loads count.
function reviewTestScope(c: FileChange, root?: string): 'strict' | 'indirect' | undefined {
  if (underReview(c.file) || reviewHarness(c.file) || binaryTestChange(c.patch)) return 'strict';
  const dir = path.posix.dirname(c.file);
  const targets = relativeLoads(c.text).map((s) => path.posix.normalize(path.posix.join(dir, s)));
  if (targets.some(underReview)) return 'strict';
  if (root === undefined) return;
  if (!/^test\/[^/]+\.test\.ts$/.test(c.file))
    return [...importClosure(targets, root)].some(underReview) ? 'strict' : undefined;
  const clientTarget = (f: string) => f.startsWith('src/');
  if (
    [
      ...importClosure(
        targets.filter((f) => !clientTarget(f)),
        root,
      ),
    ].some(underReview)
  )
    return 'strict';
  if ([...importClosure(targets.filter(clientTarget), root)].some(underReview)) return 'indirect';
}

// A skip: a `{ skip: … }` / `{ todo: … }` option on a test, or a `t.skip()` / `t.todo()` / `test.skip(` call. Only
// removing one is ignorable; adding one turns coverage off, which is a review.
const SKIP_OPTION = /\{\s*(?:skip|todo)\s*:[^{}]*\}\s*,\s*/g;
const SKIP_CALL = /(?<![\w$.])(?:t|test|it|describe)\.(?:skip|todo)\s*\(/;
const SKIP_ENABLED = /(?:^|[{,]\s*)(?:skip|todo)\s*:(?!\s*false\s*(?:[,}]|$))/;
const COMMENTS_OR_STRINGS = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/g;
const blank = (token: string) => token.replace(/[^\n]/g, ' ');
function withoutCommentsOrStrings(code: string, file: string) {
  if (code.includes('`')) {
    const { program, comments, errors } = parseSync(file, code);
    if (errors.length === 0) {
      const ranges: { start: number; end: number }[] = [...comments];
      walk(program, (node) => {
        // The quasis are literal text. Walk the expressions separately, including nested templates.
        if (
          node.type === 'TemplateElement' ||
          (node.type === 'Literal' && (typeof node.value === 'string' || 'regex' in node))
        )
          ranges.push(node);
      });
      let masked = '';
      let cursor = 0;
      for (const { start, end } of ranges.sort((a, b) => a.start - b.start)) {
        masked += code.slice(cursor, start) + blank(code.slice(start, end));
        cursor = end;
      }
      return masked + code.slice(cursor);
    }
  }
  // An isolated diff line need not parse as a complete program.
  return code.replace(COMMENTS_OR_STRINGS, blank);
}
const unskipped = (line: string) => line.replace(SKIP_OPTION, '');
// A numeric `{ timeout: N }, ` test option (inline or on its own line): adding, raising or removing alone is `read`.
const TIMEOUT_OPTION = /\{\s*timeout\s*:\s*[\d_]+\s*\}\s*,\s*/g;
const TIMEOUT_ONLY_LINE = /^\{\s*timeout\s*:\s*[\d_]+\s*\},?$/;
const withoutTimeout = (line: string) => line.replace(TIMEOUT_OPTION, '');
const IGNORED: [RegExp, string][] = [
  [/^$/, 'blank'],
  [/^(?:\/\/|\/\*|\*)/, 'comment'],
];
const IMPORT = /^(?:import\b|export\b.*\bfrom\s*['"]|\}\s*from\s*['"])/;
const importTarget = (line: string) => /['"]([^'"]+)['"]\s*(?:with\s*\{[^}]*\})?;?\s*$/.exec(line)?.[1] ?? line;

function changedLines(patch: string) {
  const out: { sign: '+' | '-'; line: string; newLine: number }[] = [];
  let newLine = 0;
  for (const l of patch.split('\n')) {
    const hunk = /^@@ -\d+(?:,\d+)? \+(\d+)/.exec(l);
    if (hunk) newLine = Number(hunk[1]) - 1;
    else if (l.startsWith(' ')) newLine++;
    else if ((l[0] === '+' || l[0] === '-') && !/^(?:\+\+\+|---) /.test(l)) {
      if (l[0] === '+') newLine++;
      out.push({ sign: l[0], line: l.slice(1).trim(), newLine });
    }
  }
  return out;
}

// What a test file's diff does beyond imports, comments, timeout options, removed skips and verbatim moves, or undefined.
function assertionChange(c: FileChange, pool: Record<'+' | '-', Map<string, number>>, kinds: Set<string>) {
  if (binaryTestChange(c.patch)) return 'binary fixture change';
  const left: ReturnType<typeof changedLines> = [];
  for (const change of changedLines(c.patch)) {
    const { sign, line } = change;
    const other = sign === '+' ? '-' : '+';
    const moved = pool[other].get(line) ?? 0;
    if (moved > 0) {
      pool[other].set(line, moved - 1);
      kinds.add('moved lines');
    } else if (IGNORED.some(([re, kind]) => re.test(line) && kinds.add(kind))) continue;
    else left.push(change);
  }
  // A skip removed: the old line with its option, the new line without it (or a skip call deleted outright).
  for (const minus of left.filter((l) => l.sign === '-')) {
    const bare = unskipped(minus.line);
    const plus = bare !== minus.line && left.find((l) => l.sign === '+' && l.line === bare);
    // A guard or other surrounding code may affect assertions, so only ignore a direct skip deletion.
    if (plus || withoutCommentsOrStrings(minus.line, c.file).search(SKIP_CALL) === 0) {
      left.splice(left.indexOf(minus), 1);
      if (plus) left.splice(left.indexOf(plus), 1);
      kinds.add('skip removed');
    }
  }
  const source = c.text.split('\n');
  const maskedSource = withoutCommentsOrStrings(c.text, c.file).split('\n');
  const added = left.find(({ sign, line, newLine }) => {
    if (sign !== '+') return false;
    const code =
      source[newLine - 1]?.trim() === line ? maskedSource[newLine - 1]! : withoutCommentsOrStrings(line, c.file);
    return unskipped(code) !== code || SKIP_CALL.test(code);
  });
  if (added) return `adds a skip: ${added.line.slice(0, 80)}`;
  // A numeric `{ timeout: N }` option added, changed or removed (on its own line or inline on a test line).
  for (let i = left.length - 1; i >= 0; i--) {
    if (TIMEOUT_ONLY_LINE.test(left[i]!.line)) {
      left.splice(i, 1);
      kinds.add('timeout');
    }
  }
  for (const minus of left.filter((l) => l.sign === '-')) {
    const baseMinus = withoutTimeout(minus.line);
    const plus = left.find(
      (l) =>
        l.sign === '+' &&
        withoutTimeout(l.line) === baseMinus &&
        (baseMinus !== minus.line || withoutTimeout(l.line) !== l.line),
    );
    if (plus) {
      left.splice(left.indexOf(minus), 1);
      left.splice(left.indexOf(plus), 1);
      kinds.add('timeout');
    }
  }
  // Imports: bindings may change, the modules they come from may not (a fake swapped in for the real server).
  const imports = left.filter((l) => IMPORT.test(l.line));
  const targets = (sign: string) =>
    imports
      .filter((l) => l.sign === sign)
      .map((l) => importTarget(l.line))
      .sort()
      .join('\n');
  if (targets('-') !== targets('+')) {
    const changed = imports.find(
      (l) =>
        !targets(l.sign === '+' ? '-' : '+')
          .split('\n')
          .includes(importTarget(l.line)),
    );
    return `an import's module changed: ${changed?.sign} ${changed?.line.slice(0, 80)}`;
  }
  if (imports.length) kinds.add('import');
  const rest = left.find((l) => !IMPORT.test(l.line));
  return rest && `${rest.sign} ${rest.line.slice(0, 80)}`;
}

/** One verdict per file under a review path or asserting on one; other files get none. */
export function reviewVerdicts(changes: readonly FileChange[], root?: string): Verdict[] {
  // Lines moved verbatim between test files cancel out (a helper moved into test/helpers/, a reordered block).
  const pool = { '+': new Map<string, number>(), '-': new Map<string, number>() };
  for (const c of changes)
    if (isTest(c.file))
      for (const { sign, line } of changedLines(c.patch)) pool[sign].set(line, (pool[sign].get(line) ?? 0) + 1);
  const testVerdicts = new Map<FileChange, Verdict>();
  const touchesReviewSourceOrFixture = changes.some(
    ({ file }) => !isDocs(file) && (isGoldenOrFixture(file) || (underReview(file) && !isTest(file))),
  );
  let touchesRiskyCompanion = false;
  for (const c of changes) {
    if (isDocs(c.file)) continue;
    if (!isTest(c.file)) {
      if (alwaysReviewSource(c.file)) touchesRiskyCompanion = true;
      continue;
    }
    const scope = reviewTestScope(c, root);
    if (!scope) continue;
    let v: Verdict;
    if (/^--- \/dev\/null$/m.test(c.patch)) {
      v = { file: c.file, review: true, rule: 'a new test file (new assertions)' };
      if (scope === 'indirect' && !touchesReviewSourceOrFixture) {
        const code = withoutCommentsOrStrings(
          changedLines(c.patch)
            .filter(({ sign }) => sign === '+')
            .map(({ line }) => line)
            .join('\n'),
          c.file,
        );
        const skip = code
          .split('\n')
          .map((line) => line.trim())
          .find((line) => SKIP_CALL.test(line) || SKIP_ENABLED.test(line));
        v = skip
          ? { file: c.file, review: true, rule: `adds a skip: ${skip.slice(0, 80)}` }
          : { file: c.file, review: false, rule: 'new test reaches review source only through client code' };
      }
    } else if (/^\+\+\+ \/dev\/null$/m.test(c.patch))
      v = { file: c.file, review: true, rule: 'a deleted test file (assertions removed)' };
    else {
      const kinds = new Set<string>();
      const fired = assertionChange(c, pool, kinds);
      v = fired
        ? { file: c.file, review: true, rule: `assertion change (first: ${fired})` }
        : { file: c.file, review: false, rule: `tests only: ${[...kinds].sort().join(', ') || 'mode change'}` };
    }
    testVerdicts.set(c, v);
    if (v.review || isGoldenOrFixture(c.file)) touchesRiskyCompanion = true;
  }
  const out: Verdict[] = [];
  for (const c of changes) {
    if (isDocs(c.file)) continue;
    if (isTest(c.file)) {
      const v = testVerdicts.get(c);
      if (v) out.push(v);
      continue;
    }
    if (!underReview(c.file)) continue;
    if (alwaysReviewSource(c.file))
      out.push({ file: c.file, review: true, rule: 'source or wire under a desync/save-loss review path' });
    else if (touchesRiskyCompanion)
      out.push({
        file: c.file,
        review: true,
        rule: 'source under a review path (paired with wire, save, golden or assertion change)',
      });
    else
      out.push({
        file: c.file,
        review: false,
        rule: 'query or refactor under a review path (goldens, WORLD_NS and wire/save paths unchanged)',
      });
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const wt = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--base');
  if (!wt) {
    console.error('usage: npm run review-stamp -- <worktree> [--id] [--files] [--no-fetch] [--base <ref>]');
    process.exit(1);
  }
  const base = args.includes('--base') ? args[args.indexOf('--base') + 1] : 'origin/main';
  if (!base) throw new Error('--base needs a ref');
  const git = (a: string[], input?: string) =>
    execFileSync('git', ['-C', wt, ...a], { encoding: 'utf8', input, maxBuffer: 256 << 20, stdio: 'pipe' });

  if (!args.includes('--no-fetch')) git(['fetch', '-q', 'origin']);
  const range = `${base}...HEAD`;
  const files = git(['diff', '--no-renames', '--name-only', range]).split('\n').filter(Boolean);
  const show = (f: string) => {
    try {
      return git(['show', `HEAD:${f}`]);
    } catch {
      return git(['show', `${base}:${f}`]); // deleted on the branch: what it loaded before
    }
  };
  const changes = files
    .filter((f) => !isDocs(f) && (underReview(f) || isTest(f)))
    .map((file) => ({
      file,
      patch: git(['diff', '--no-renames', '--no-color', '-U0', range, '--', file]),
      text: show(file),
    }));
  const verdicts = reviewVerdicts(changes, path.resolve(wt));
  const review = verdicts.filter((v) => v.review).map((v) => v.file);
  // Once anything needs review, the stamp covers every file the gate classed, `read` ones too: a skip or import added
  // to a test after the review changes the stamp, and nothing rides along unread.
  const stamped = review.length ? verdicts.map((v) => v.file) : [];
  const diff = stamped.length ? git(['diff', '--no-color', '--no-ext-diff', '--binary', range, '--', ...stamped]) : '';
  // A diff of mode changes alone has no patch id; hash its text so a reviewed change never goes unstamped.
  const id = diff && (git(['patch-id', '--stable'], diff).trim() || createHash('sha1').update(diff).digest('hex'));
  let stamp = id ? id.slice(0, 12) : '';
  const receipt = git(['rev-parse', '--path-format=absolute', '--git-path', 'rule-rebase-review']).trim();
  if (stamp && existsSync(receipt)) {
    const saved = JSON.parse(readFileSync(receipt, 'utf8'));
    if (
      saved.head === git(['rev-parse', 'HEAD']).trim() &&
      saved.base === git(['merge-base', base, 'HEAD']).trim() &&
      /^[0-9a-f]{12}$/.test(saved.stamp)
    )
      stamp = saved.stamp;
  }

  if (args.includes('--id')) {
    if (stamp) console.log(stamp);
  } else if (args.includes('--files')) {
    for (const v of verdicts) console.log(`${v.review ? 'review' : 'read'} ${v.file}: ${v.rule}`);
  } else {
    for (const v of verdicts) console.log(`  ${v.review ? 'review' : 'read  '} ${v.file}: ${v.rule}`);
    if (stamp) {
      console.log(`review stamp ${stamp} (${stamped.length} file${stamped.length === 1 ? '' : 's'} since ${base}).`);
      console.log(`Ship with: npm run ship-queue -- ${wt} --reviewed "${stamp} <who, what they found>"`);
    } else if (verdicts.length) {
      console.log(
        'No independent review needed (read-only / refactor / timeout-only). The orchestrator reads and ships with',
      );
      console.log(`  npm run ship-queue -- ${wt} --orchestrator-read "<what changed>"`);
    } else
      console.log(`Nothing under ${REVIEW_PATHS.join(', ')} or their tests since ${base}: no review stamp needed.`);
  }
}
