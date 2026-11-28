// The local level gate. Follow runtime imports instead of the unit walk's type/comment edges into browser code.
import fs from 'node:fs';
import path from 'node:path';
import { isDocs } from './docs-path.ts';
import { runtimeSpecifiers } from '../scan/parse.ts';

// Layouts, site modules, compiled placements and kits can be discovered or read by a computed path. The level
// probes also evaluate source slices with injected bindings, so their input directories aren't all import edges.
const INPUTS = [
  'dev/level/',
  'dev/layouts/',
  'src/place/',
  'src/prefab/',
  'src/entities/railway/',
  'src/entities/route-greybox/',
  'content/built/',
  'assets/built/',
];
const SITE = /^src\/pois\/[^/]+\/site\.ts$/;
const SOURCE_READS = new Set([
  'src/entities/town/workshop.ts',
  'src/render/boxes.ts',
  'src/render/place-tree-view.ts',
  'src/render/tree-roots.ts',
]);

export function needsLevelCheck(files: readonly string[], root = path.resolve(import.meta.dirname, '../..')): boolean {
  const changed = new Set(files.filter((f) => !isDocs(f)));
  if (!changed.size) return false;
  for (const f of changed)
    if (
      INPUTS.some((prefix) => f.startsWith(prefix)) ||
      SITE.test(f) ||
      SOURCE_READS.has(f) ||
      f === 'package.json' ||
      f === 'package-lock.json'
    )
      return true;

  const queue = [
    'dev/level/check.ts',
    'dev/sim/hooks.ts',
    ...fs.globSync('src/pois/*/site.ts', { cwd: root }).map((f) => f.split(path.sep).join('/')),
  ];
  const seen = new Set<string>();
  for (const file of queue) {
    // Check the path before opening it so a deleted import still selects the gate.
    if (changed.has(file)) return true;
    if (seen.has(file) || !file.endsWith('.ts')) continue;
    seen.add(file);
    const abs = path.resolve(root, file);
    if (!fs.existsSync(abs)) continue;
    for (const spec of runtimeSpecifiers(fs.readFileSync(abs, 'utf8'))) {
      if (spec.startsWith('./') || spec.startsWith('../'))
        queue.push(path.posix.join(path.posix.dirname(file), spec.split('?')[0]!));
    }
  }
  return false;
}
