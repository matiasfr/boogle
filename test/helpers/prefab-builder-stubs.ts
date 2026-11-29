import { Group } from 'three/webgpu';
import type { Builder } from '../../src/prefab/builders.ts';
import { names } from '../../src/prefab/names.ts';

/** Mirror the runtime's startup registry, with fresh empty visuals for uninspected builders. */
export function stubPrefabBuilders(overrides: readonly (readonly [string, Builder])[] = []) {
  return new Map<string, Builder>([...names.builders.map((name) => [name, () => new Group()] as const), ...overrides]);
}
