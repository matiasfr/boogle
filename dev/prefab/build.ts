// Typed authoring runs only here. The browser reads the committed, validated JSON.
import { assertAuthoredNumbers } from './authored.ts';
import path from 'node:path';
import { canonical, compile, writeArtifacts } from './compiler.ts';
import { names } from '../../src/prefab/names.ts';
import type { PrefabDef } from '../../src/prefab/types.ts';
import { authoredContent } from './content.ts';

const root = path.resolve(import.meta.dirname, '../..');
const { prefabs, levels } = authoredContent();
assertAuthoredNumbers({ prefabs, levels }, 'authored content');
const outputs = compile(prefabs, levels, names);
const check = process.argv.includes('--check');
writeArtifacts(outputs, path.join(root, 'content/built'), check);
console.log(
  `prefabs: ${prefabs.length} records, ${levels.length} levels, ${[...outputs.values()].reduce((n, s) => n + Buffer.byteLength(s), 0)} bytes${check ? ', fresh' : ''}`,
);
const areas = new Map<string, { records: number; bytes: number }>();
const artifact = JSON.parse(outputs.get('prefabs.json')!) as { prefabs: Record<string, PrefabDef> };
for (const def of Object.values(artifact.prefabs)) {
  const area = def.key.startsWith('railway.halt-') ? 'halts' : def.key.split('.')[0]!;
  const total = areas.get(area) ?? { records: 0, bytes: 0 };
  total.records++;
  total.bytes += Buffer.byteLength(canonical(def));
  areas.set(area, total);
}
for (const [area, total] of [...areas].sort())
  console.log(`area ${area}: ${total.records} records, ${total.bytes} definition bytes (standalone canonical records)`);
