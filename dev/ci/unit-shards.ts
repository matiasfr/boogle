// Full CI only; local/ship modes and the nightly's three native Node shards keep their settings.
// Whole-file seconds rounded up from CI (docs/research/ci-unit-shard-time.md).
// Missing/new files cost 1s until measured, unless they are numbered splits of a measured suite.
// Every discovered file is assigned, regardless of this table.
export const CI_UNIT_SHARDS = 14;
export const CI_UNIT_CONCURRENCY = 3;
import SECONDS from './unit-weights.json' with { type: 'json' };

const SPLIT_SUFFIX = /-\d+$/;

function weightKey(file: string): string {
  return file
    .replaceAll('\\', '/')
    .replace(/^test\//, '')
    .replace(/\.test\.ts$/, '');
}

/** Undefined means unmeasured: still assigned, but the timing reporter warns. */
export function unitWeight(file: string): number | undefined {
  return (SECONDS as Readonly<Record<string, number>>)[weightKey(file)];
}

/** Share a measured suite's weight across unmeasured numbered splits (e.g. `foo-2.test.ts`)
 * so newly split heavy files spread across CI shards before the next `unit-weights.json` refresh. */
export function defaultUnitWeight(
  files: readonly string[],
  measured: (file: string) => number | undefined = unitWeight,
): (file: string) => number {
  const families = new Map<string, { measured: number; total: number }>();
  for (const file of files) {
    const base = weightKey(file).replace(SPLIT_SUFFIX, '');
    const family = families.get(base) ?? { measured: 0, total: 0 };
    family.total += 1;
    const seconds = measured(file);
    if (seconds !== undefined) family.measured += seconds;
    families.set(base, family);
  }
  return (file: string) => {
    const direct = measured(file);
    if (direct !== undefined) return direct;
    const key = weightKey(file);
    const base = key.replace(SPLIT_SUFFIX, '');
    if (base !== key) {
      const family = families.get(base);
      const baseSeconds = family && family.measured > 0 ? family.measured : measured(`test/${base}.test.ts`);
      if (baseSeconds !== undefined) return Math.max(1, Math.ceil(baseSeconds / Math.max(2, family?.total ?? 2)));
    }
    return 1;
  };
}

// Node's CLI schedules the files alphabetically even when given a differently ordered argv.
function finishTime(files: string[], weight: (file: string) => number) {
  const workers = Array<number>(CI_UNIT_CONCURRENCY).fill(0);
  for (const file of files.sort()) {
    const first = workers.indexOf(Math.min(...workers));
    workers[first]! += weight(file);
  }
  return Math.max(...workers);
}

/** Place expensive files first. Compare when the candidate shard's final worker would finish;
 * break ties by total work, then shard index, so empty worker slots fill evenly. */
export function unitShards(
  files: readonly string[],
  total: number,
  weight?: (file: string) => number,
): string[][] {
  if (!Number.isInteger(total) || total < 1) throw new Error('unit shard total must be a positive integer');
  const resolveWeight = weight ?? defaultUnitWeight(files);
  const bins = Array.from({ length: total }, () => ({ seconds: 0, files: [] as string[] }));
  for (const file of [...files].sort((a, b) => resolveWeight(b) - resolveWeight(a) || a.localeCompare(b))) {
    let best = bins[0]!;
    let earliest = Infinity;
    for (const bin of bins) {
      const finish = finishTime([...bin.files, file], resolveWeight);
      if (finish < earliest || (finish === earliest && bin.seconds < best.seconds)) {
        best = bin;
        earliest = finish;
      }
    }
    best.files.push(file);
    best.seconds += resolveWeight(file);
  }
  return bins.map((bin) => bin.files.sort());
}
