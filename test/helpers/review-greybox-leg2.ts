import { RAIL_LEGS } from '../../src/sim/railway-route.ts';
import { buildSeedWorld, restore, type Seed } from './rail.ts';

export const INCLINE = RAIL_LEGS.findIndex((l) => l.id === 'incline');
export const BAY = RAIL_LEGS.findIndex((l) => l.id === 'bay-cut');
export const copy = (stage: Parameters<typeof buildSeedWorld>[0]): Seed => {
  const s = buildSeedWorld(stage);
  return { w: restore(s.w), t: s.t };
};
