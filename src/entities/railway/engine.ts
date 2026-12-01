// The railway's train engine, A at 1.25× with a walk-in cab (docs/plans/engine-previz.md, "Build plan: the picked
// engine"): its size, cab, boiler seat, collider and decks, from the same sidecar its Blender recipe reads
// (assets/src/engine.json, assets/src/engine.py), in the car's frame: x across, y up from the rail line, z forward,
// the origin halfway along the frame. No three.js, so the layout tests read the numbers the views and colliders use.
// Client-side only: no src/sim, wire or save reads any of this.
import spec from '../../../assets/src/engine.json' with { type: 'json' };
import diesel from '../../../assets/src/engine-diesel.json' with { type: 'json' };
import cargo from '../../../assets/src/engine-cargo.json' with { type: 'json' };
import bullet from '../../../assets/src/engine-bullet.json' with { type: 'json' };
import electric from '../../../assets/src/engine-electric.json' with { type: 'json' };
import type { EngineEra } from '../../sim/railway-train.ts';
import type { CarSpec } from './cars.ts';

const S = spec.scale,
  cab = spec.cab;
// The derivation engine.py makes (fitBuddy in character/engine-previz-parts.ts): the unit cab scaled, lengthened
// behind until Buddy's doorway fits, its floor on the footplate, its roof over Buddy's collider and the headroom.
const zFront = cab.zFront * S,
  oldLength = (cab.zFront - cab.zBack) * S,
  length = Math.max(oldLength, cab.post + cab.door + cab.ahead),
  stretch = length - oldLength,
  zBack = zFront - length,
  floor = cab.floor * S + 0.02,
  roofUnder = floor + cab.fits + cab.headroom,
  hx = cab.hxIn + cab.wall,
  rear = -(spec.frame.hz * S + stretch),
  front = spec.frame.hz * S,
  shift = -(front + rear) / 2;
const door0 = zBack + cab.post + shift;

/** The engine's car: the frame and footplate, its deck top the cab floor. Line 2's trains lead with it; the wagon
 * prototype and the track layer keep LOCO. */
export const ENGINE: CarSpec = {
  hx: Math.max(spec.frame.hx * S, hx),
  hz: (front - rear) / 2,
  top: floor,
};

/** The walk-in cab (owner, 10 November: Buddy fits in it), in the car's frame. */
export const ENGINE_CAB = {
  floor,
  roofUnder,
  roofTop: roofUnder + 0.1,
  /** The roof's half width and its ends, eaves included. */
  roofHx: hx + 0.1,
  roofZ: [zBack - 0.12 + shift, zFront + 0.12 + shift] as const,
  /** The side walls' outer face and their thickness. */
  hx,
  wall: cab.wall,
  zBack: zBack + shift,
  zFront: zFront + shift,
  /** Each side's doorway (one at +x, one at −x), at the back of the cab, and its head. */
  door: { z: [door0, door0 + cab.door] as const, top: Math.min(roofUnder - 0.12, floor + cab.fits + cab.doorHead) },
  /** The step under each doorway, halfway up from the halt deck. */
  step: (cab.haltDeck + floor) / 2 + 0.03,
};

export function remapEngineRider(
  point: { x: number; z: number },
  previousCab: typeof ENGINE_CAB,
  cab: typeof ENGINE_CAB,
  onRoof: boolean,
) {
  const [oldBack, oldFront] = onRoof ? previousCab.roofZ : [previousCab.zBack, previousCab.zFront];
  const [back, front] = onRoof ? cab.roofZ : [cab.zBack, cab.zFront];
  const t = Math.max(0, Math.min(1, (point.z - oldBack) / (oldFront - oldBack)));
  const hx = (onRoof ? cab.roofHx : cab.hx) - 0.55;
  const inset = Math.min(0.55, (front - back) / 2);
  point.x = Math.max(-hx, Math.min(hx, point.x));
  point.z = back + inset + t * (front - back - 2 * inset);
}

/** The fitted boiler: its barrel's axis height and radius, its top (the rideable top, as today's), and its back end
 * (the backhead, in the cab) and front (the smokebox door). */
export const ENGINE_BOILER = {
  y: spec.boiler.y * S,
  r: spec.boiler.r * S,
  top: (spec.boiler.y + spec.boiler.r) * S,
  zBack: spec.boiler.z[0]! * S + shift,
  zFront: spec.boiler.smokebox.z[1]! * S + shift,
  /** Where the steam leaves the chimney's cap. */
  chimney: { y: (spec.boiler.y + spec.boiler.r + 0.47) * S, z: spec.boiler.chimneyZ * S + shift },
};

/** The drivers (the place kit's wheel batch): radius, and their axles either side of the middle. */
export const ENGINE_WHEELS = {
  r: spec.wheels.r * S,
  // The back drivers moved back with the cab's lengthening, so they stand even about the middle.
  z: spec.wheels.z[1]! * S + shift,
  /** The side rods' crank throw. */
  throw: 0.12 * S,
};

/** The little guy's tall stool: where it stands, its seat top and its footrest. */
export const ENGINE_STOOL = {
  x: -(cab.hxIn - 0.58 / 2 - 0.1),
  z: zFront - 0.6 + shift,
  seat: floor + spec.stool.seat,
  footrest: floor + spec.stool.footrest,
};

/** The longer boiler's frame (the upgrade, not yet in the game): 0.5 m longer ahead, the cab where it is. */
export const ENGINE_LONG_AHEAD = spec.long.ahead * S;

/** How far past the cab's inner faces (and under its floor, onto the step) someone already in it still counts as in:
 * through the wall's thickness and a little beyond, so a step back in the doorway doesn't flicker the cutaway. */
export const CAB_KEEP = 0.25;
/** Is a body in the cab's interior, for the cutaway (train-view.ts)? `x`, `z` are its middle and `feet` its feet, in
 * the car's frame. In means the middle is inside the walls' inner faces with the feet between the floor and the
 * roof's underside: beside the cab on a platform, in the air next to a doorway, on the step, on the roof, on the
 * coupling or on the footplate ahead is out (owner, 14 November: the roof came off when he jumped close to the cab).
 * `keep` is for whoever was in on the last frame: CAB_KEEP wider, and down to the step. */
export function inEngineCab(x: number, feet: number, z: number, keep = false, c = ENGINE_CAB) {
  const m = keep ? CAB_KEEP : 0,
    hxIn = c.hx - c.wall;
  return (
    Math.abs(x) < hxIn + m &&
    z > c.zBack + c.wall - m &&
    z < c.zFront - c.wall + m &&
    feet > (keep ? c.step : c.floor) - 0.15 &&
    feet < c.roofUnder
  );
}

type Box = { x: [number, number]; y: [number, number]; z: [number, number] };
/** The engine's solid parts beyond its deck box, in the car's frame (y from the rail line): the boiler (when fitted),
 * the cab's walls either side of each doorway, its front and back walls, the roof, the steps. The doors are not solid:
 * they swing open (train-view.ts), so a doorway never blocks the player's collider (0.9 m wide, 1.7 m tall). */
export function engineSolids(boiler: boolean, c = ENGINE_CAB, frontTop = c.roofUnder): Box[] {
  const b = ENGINE_BOILER,
    w = c.wall,
    list: Box[] = [];
  if (boiler) list.push({ x: [-b.r, b.r], y: [c.floor, b.top], z: [b.zBack, b.zFront] });
  for (const side of [-1, 1]) {
    const x: [number, number] = side > 0 ? [c.hx - w, c.hx] : [-c.hx, -(c.hx - w)];
    list.push({ x, y: [c.floor, c.roofUnder], z: [c.zBack, c.door.z[0]] });
    list.push({ x, y: [c.floor, c.roofUnder], z: [c.door.z[1], c.zFront] });
    list.push({ x, y: [c.door.top, c.roofUnder], z: [c.door.z[0], c.door.z[1]] });
    const sx: [number, number] = side > 0 ? [c.hx - 0.1, c.hx + 0.2] : [-c.hx - 0.2, -c.hx + 0.1];
    list.push({ x: sx, y: [c.step - 0.07, c.step], z: [c.door.z[0] + 0.1, c.door.z[1] - 0.1] });
  }
  const inner: [number, number] = [-(c.hx - 0.03), c.hx - 0.03];
  list.push({ x: inner, y: [c.floor, frontTop], z: [c.zFront - w, c.zFront - 0.01] });
  list.push({ x: inner, y: [c.floor, c.roofUnder], z: [c.zBack + 0.01, c.zBack + w] });
  list.push({ x: [-c.roofHx, c.roofHx], y: [c.roofUnder - 0.01, c.roofTop], z: [...c.roofZ] });
  return list;
}

/** The deck under a rider's feet, as the platform asks it (src/physics/platforms.ts, `topAt`), in the car's frame:
 * the roof or the boiler's top when they stand up there, the step outside a doorway, the cab floor and footplate
 * everywhere else. `feet` is how high their feet are; within `reach` under a top, they stand on it. */
export function engineDeckAt(x: number, z: number, feet: number, boiler: boolean, reach = 0.3, c = ENGINE_CAB) {
  const b = ENGINE_BOILER;
  if (Math.abs(x) <= c.roofHx && z >= c.roofZ[0] && z <= c.roofZ[1] && feet >= c.roofTop - reach) return c.roofTop;
  if (boiler && Math.abs(x) <= b.r && z >= b.zBack && z <= b.zFront && feet >= b.top - reach) return b.top;
  if (Math.abs(x) > c.hx && z >= c.door.z[0] + 0.1 && z <= c.door.z[1] - 0.1 && feet < c.floor - 0.15) return c.step;
  return c.floor;
}

/** The service engine's walkable surfaces and cab in the local rail frame. */
export const STEAM_ENGINE = {
  asset: 'engine',
  car: ENGINE,
  cab: ENGINE_CAB,
  driver: ENGINE_STOOL,
  wheels: ENGINE_WHEELS,
  solids: engineSolids,
  deckAt: engineDeckAt,
  cabContains: inEngineCab,
} as const;

const dieselCab: typeof ENGINE_CAB = {
  hx: diesel.halfWidth,
  wall: 0.09,
  zBack: 0.51,
  zFront: 3.1,
  floor: diesel.cab.floor,
  roofUnder: 3.27,
  roofTop: 3.49,
  roofHx: diesel.halfWidth,
  roofZ: [0.39, 3.17],
  door: { z: [diesel.cab.doorZ[0]!, diesel.cab.doorZ[1]!], top: 3.14 },
  step: 1.16,
};
const electricCab: typeof ENGINE_CAB = {
  hx: electric.halfWidth,
  wall: 0.055,
  zBack: 1.11,
  zFront: 3.49,
  floor: electric.floor,
  roofUnder: 2.47,
  roofTop: 2.76,
  roofHx: 0.94,
  roofZ: [1.1, 2.3],
  door: { z: [electric.door[0]!, electric.door[1]!], top: 2.48 },
  step: 0.4,
};
type BodyData = {
  asset: string;
  hx: number;
  back: number;
  front: number;
  rearDrawbar: number;
  frontDrawbar: number;
  cab: typeof ENGINE_CAB;
  driver: readonly number[];
  pivots: readonly [number, number];
  truckAxle: number;
  roomTop: number;
  nose?: readonly Box[];
};
function modernSpec(d: BodyData) {
  const c = d.cab;
  const room: Box = { x: [-c.hx, c.hx], y: [c.floor, d.roomTop], z: [-d.back, c.zBack] };
  return {
    ...d,
    car: { hx: d.hx, hz: (d.back + d.front) / 2, top: c.floor },
    driver: { x: d.driver[0]!, seat: d.driver[1]!, z: d.driver[2]!, footrest: c.floor },
    axle: (d.pivots[1] - d.pivots[0]) / 2,
    coupler: d.rearDrawbar,
    buffers: { hx: 0.18, back: d.rearDrawbar - d.back, front: d.frontDrawbar - d.front },
    solids: () => [...engineSolids(false, c, d.nose ? 1.57 : c.roofUnder), room, ...(d.nose ?? [])],
    deckAt: (x: number, z: number, feet: number) => {
      let top =
        z >= -d.back && z < c.zBack && Math.abs(x) <= c.hx && feet >= d.roomTop - 0.3
          ? d.roomTop
          : engineDeckAt(x, z, feet, false, 0.3, c);
      if (d.nose)
        for (const box of d.nose) {
          if (x >= box.x[0] && x <= box.x[1] && z >= box.z[0] && z <= box.z[1] && feet >= box.y[1] - 0.3)
            top = Math.max(top, box.y[1]);
        }
      return top;
    },
    cabContains: (x: number, feet: number, z: number, keep: boolean) => inEngineCab(x, feet, z, keep, c),
  };
}
export const DIESEL_ENGINE = modernSpec({
  asset: 'engine-diesel',
  hx: 1.387,
  back: 4.27,
  front: 4.27,
  rearDrawbar: 4.52,
  frontDrawbar: 4.52,
  cab: dieselCab,
  driver: diesel.cab.seat,
  pivots: [-diesel.bogieZ, diesel.bogieZ],
  truckAxle: 0.64,
  roomTop: 3.36,
});
export const ELECTRIC_ENGINE = modernSpec({
  asset: 'engine-electric',
  hx: 1.246,
  back: -electric.tail,
  front: electric.nose,
  rearDrawbar: 5.09,
  frontDrawbar: electric.nose,
  cab: electricCab,
  driver: electric.seat,
  pivots: [-electric.bogieCentre, electric.bogieCentre],
  truckAxle: 0.56,
  roomTop: 2.76,
});
const bulletCab: typeof ENGINE_CAB = {
  hx: 1.25,
  wall: 0.07,
  zBack: bullet.carriageRear + 0.1,
  zFront: 2.78,
  floor: bullet.floor,
  roofUnder: 2.79,
  roofTop: 2.98,
  roofHx: 1.17,
  roofZ: [bullet.carriageRear, 1.15],
  door: { z: [bullet.door[0]!, bullet.door[1]!], top: 2.53 },
  step: 0.54,
};
// Low, progressively narrower solids follow the hood ahead of the dash.
const bulletNose: Box[] = bullet.nosePanels.slice(2, -1).map((panel, i) => {
  const next = bullet.nosePanels[i + 3]!,
    hx = next[1]!;
  return { x: [-hx, hx], y: [bullet.floor, Math.max(bullet.floor + 0.01, next[2]!)], z: [panel[0]!, next[0]!] };
});
export const BULLET_ENGINE = modernSpec({
  asset: 'engine-bullet',
  hx: 1.275,
  back: -bullet.carriageRear,
  front: 5.88,
  rearDrawbar: -bullet.rearCoupling[2]!,
  frontDrawbar: 5.88,
  cab: bulletCab,
  driver: bullet.seat,
  pivots: [bullet.bogies[0]!, bullet.bogies[1]!],
  truckAxle: bullet.axleSpacing / 2,
  roomTop: 2.98,
  nose: bulletNose,
});
const cargoCab: typeof ENGINE_CAB = {
  hx: 1.2,
  wall: 0.12,
  zBack: 1.44,
  zFront: 3.27,
  floor: cargo.floor,
  roofUnder: 3.48,
  roofTop: 3.8,
  roofHx: 1.32,
  roofZ: [1.27, 3.28],
  door: { z: [1.53, 2.59], top: 3.27 },
  step: 0.98,
};
const cargoBase = modernSpec({
  asset: 'engine-cargo',
  hx: 1.375,
  back: cargo.deckHalfLength,
  front: cargo.deckHalfLength,
  rearDrawbar: 4.97,
  frontDrawbar: 4.97,
  cab: cargoCab,
  driver: [cargo.driver.x, cargo.driver.seat, cargo.driver.z],
  pivots: [cargo.truckCentres[0]!, cargo.truckCentres[1]!],
  truckAxle: cargo.axlePitch,
  roomTop: 3.31,
});
// The narrow hood leaves the two continuous outside walkways free to the end ladders.
const cargoHood: Box[] = [
  { x: [-0.69, 0.69], y: [cargo.floor, 3.02], z: [-4.3, 1.44] },
  { x: [-1.1, 1.1], y: [2.43, 3.31], z: [-4.38, -1.8] },
  { x: [-1.18, 1.18], y: [cargo.floor, 2.67], z: [3.27, 4.42] },
];
export const CARGO_ENGINE = {
  ...cargoBase,
  solids: () => [...engineSolids(false, cargoCab), ...cargoHood],
  deckAt(x: number, z: number, feet: number) {
    let top = engineDeckAt(x, z, feet, false, 0.3, cargoCab);
    for (const box of cargoHood) {
      if (x >= box.x[0] && x <= box.x[1] && z >= box.z[0] && z <= box.z[1] && feet >= box.y[1] - 0.3)
        top = Math.max(top, box.y[1]);
    }
    return top;
  },
};
export const PASSENGER_ENGINES = { diesel: DIESEL_ENGINE, electric: ELECTRIC_ENGINE, bullet: BULLET_ENGINE } as const;
export const MODERN_ENGINES = { ...PASSENGER_ENGINES, cargo: CARGO_ENGINE } as const;
export type ModernEra = keyof typeof MODERN_ENGINES;
export type PassengerEra = keyof typeof PASSENGER_ENGINES;
export const modernEra = (era: EngineEra): PassengerEra | undefined =>
  era === 'diesel' || era === 'electric' || era === 'bullet' ? era : undefined;
