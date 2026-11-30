// The explicit ESM entry retains access checks in production. Native component classes
// belong to one world. Callers create fresh definitions for each room or scratch world.
import { World } from '@lastolivegames/becsy/lib/index.js';
export { System as CheckedSystem, Type as CheckedType } from '@lastolivegames/becsy/lib/index.js';

type Options = NonNullable<Parameters<typeof World.create>[0]>;
export function createCheckedWorld(defs: NonNullable<Options['defs']>) {
  return World.create({ defs, threads: 1 });
}
