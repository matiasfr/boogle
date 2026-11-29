import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { LevelDef, PrefabDef } from '../../src/prefab/types.ts';
import { haltKitContent } from './halts.ts';
import { rotundaContent } from './rotunda.ts';
import { cliffKitContent } from './cliff-kit.ts';
import { canopyCleft } from './cliff-kit-canopy.ts';

const root = path.resolve(import.meta.dirname, '../..');
const prefabs: PrefabDef[] = [],
  levels: LevelDef[] = [];
// Forward slashes on Windows too (globSync joins with path.sep), so the prefabs/levels split below matches.
const sources = fs.globSync('src/content/{prefabs,levels}/*.ts', { cwd: root }).map((f) => f.split(path.sep).join('/'));
for (const file of sources.sort()) {
  const source = (await import(pathToFileURL(path.join(root, file)).href)) as {
    prefabs?: PrefabDef[];
    levels?: LevelDef[];
  };
  if (file.startsWith('src/content/prefabs/')) {
    if (!Array.isArray(source.prefabs)) throw new Error(`${file}: export prefabs array`);
    prefabs.push(...source.prefabs);
  } else {
    if (!Array.isArray(source.levels)) throw new Error(`${file}: export levels array`);
    levels.push(...source.levels);
  }
}

export function authoredContent(freshCliffKit = false) {
  return {
    prefabs,
    levels: [
      ...levels,
      ...haltKitContent().levels,
      ...rotundaContent().levels,
      ...cliffKitContent(freshCliffKit).levels,
      canopyCleft,
    ],
  };
}
