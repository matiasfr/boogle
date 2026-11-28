import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

export const callsLog = 'docs/agent-calls.md';

export function onlyCallsLog(paths: string[]) {
  return paths.length === 1 && paths[0] === callsLog;
}

const hunk = /^<<<<<<< [^\n]*\n([\s\S]*?)^\|\|\|\|\|\|\| [^\n]*\n([\s\S]*?)^=======\n([\s\S]*?)^>>>>>>> [^\n]*\n/gm;
const marker = /^(?:<<<<<<<|\|\|\|\|\|\|\||=======|>>>>>>>)/m;
const lines = (text: string) => text.split('\n').slice(0, -1);

function addedRows(base: string[], side: string[]) {
  const added = base.map((): string[] => []);
  added.push([]);
  let next = 0;
  for (const line of side) {
    if (line === base[next]) next++;
    else if (/^\|.+\|$/.test(line) && !/^\|[\s|:-]+\|$/.test(line)) added[next]!.push(line);
    else return;
  }
  if (next === base.length) return added;
}

export function resolveCallsLog() {
  const original = readFileSync(callsLog, 'utf8');
  const normalized = original.replace(/\r\n/g, '\n');
  let refused = false;
  const merged = normalized.replace(hunk, (match, main: string, base: string, job: string) => {
    const before = lines(base);
    const upstream = addedRows(before, lines(main));
    const incoming = addedRows(before, lines(job));
    if (!upstream || !incoming || marker.test(main + base + job)) {
      refused = true;
      return match;
    }
    const seen = new Set(before);
    const keep = (row: string) => {
      if (seen.has(row)) return false;
      seen.add(row);
      return true;
    };
    return upstream
      .flatMap((rows, i) => [...rows, ...incoming[i]!].filter(keep).concat(before.slice(i, i + 1)))
      .map((row) => row + '\n')
      .join('');
  });
  if (refused || marker.test(merged) || merged === normalized) return false;
  writeFileSync(callsLog, original.includes('\r\n') ? merged.replace(/\n/g, '\r\n') : merged);
  return true;
}

// Same probe for a DIRTY PR and a conflict found before the PR exists. Status 8 marks the one retryable path.
if (import.meta.main) {
  const [cwd, base, head] = process.argv.slice(2);
  if (!cwd || !base || !head) throw new Error('usage: calls-log-rebase <worktree> <base> <head>');
  const result = spawnSync('git', ['merge-tree', '--write-tree', '--name-only', '--no-messages', '-z', base, head], {
    cwd,
    encoding: 'utf8',
  });
  if (result.status === 1) {
    const paths = result.stdout.split('\0').slice(1).filter(Boolean);
    if (paths.length) {
      console.log(paths.join(' '));
      process.exitCode = onlyCallsLog(paths) ? 8 : 1;
    }
  }
}
