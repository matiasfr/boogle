import { consistOf } from '../entities/railway/cars.ts';
import { line2At, line2Y } from '../entities/railway/line2-path.ts';
import { lapSlots } from '../sim/railway-lap.ts';
import { LINE2, RAIL_HALTS, RAIL_TRAINS } from '../sim/railway-lines.ts';
import { ORIGIN } from './layout.ts';

/** The halt marks the player car. Cars from the joined cave line face the other way. */
export function haltEngines(name: 'Quarry' | 'Ring Island') {
  const halt = RAIL_HALTS.find((h) => h.line === LINE2 && h.name === name)!;
  return lapSlots(LINE2, true).map((slot) => {
    const line = RAIL_TRAINS[slot]!.line;
    const offset = consistOf({ line, wagon: false, steel: false })[0]!.offset;
    const s = halt.s / 100 + (line === LINE2 ? offset : -offset);
    const frame = line2At(s, { x: 0, z: 0, ux: 0, uz: 0 }, true);
    const parked = { ...frame, x: frame.x + ORIGIN.x, z: frame.z + ORIGIN.z, y: line2Y(s) };
    return { slot, id: `railway:train${slot}-0`, parked };
  });
}
