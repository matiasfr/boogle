// Renderer-free Local water contract. GPU results are published only at the pre-physics boundary; callers never wait.
import { SEA } from '../constants.ts';
import { groundHeight } from '../island/heights.ts';

export type WaterPosition = { x: number; y: number; z: number };
export type WaterSample = {
  height: number;
  verticalVelocity: number;
  bedHeight: number;
  body: 'sea' | 'pond' | 'dry';
  bodyId: string;
  valid: boolean;
  age: number; // seconds since the GPU kernel sampled it; still water has age zero
  normal: readonly [number, number]; // outward coast normal, not the optical surface normal
};
export type WaterProvider = {
  surfaceAt?(x: number, z: number): number;
  sampleAt(id: string, p: WaterPosition): WaterSample;
  nearby(p: WaterPosition): WaterSample;
  invalidate(id: string): void;
  forget(id: string): void;
};
type Pond = {
  id: string;
  level: number;
  ellipse?: { x: number; z: number; rx: number; rz: number };
  contains(p: WaterPosition): boolean;
  bedAt(p: WaterPosition): number;
};
const ponds = new Map<string, Pond>();
const exclusions = new Map<string, (p: WaterPosition) => boolean>();
let pondList = Array.from(ponds.values());
let exclusionList = Array.from(exclusions.values());
let provider: WaterProvider | null = null;
const flat = (p: WaterPosition): WaterSample => ({
  height: SEA,
  verticalVelocity: 0,
  bedHeight: groundHeight(p.x, p.z),
  body: 'sea',
  bodyId: 'sea',
  valid: true,
  age: 0,
  normal: [0, 0],
});
function excludedAt(p: WaterPosition) {
  for (const contains of exclusionList) if (contains(p)) return true;
  return false;
}
function pondAbove(p: WaterPosition, height: number) {
  let highest: Pond | undefined;
  for (const pond of pondList) {
    if (pond.level > height && pond.contains(p)) {
      highest = pond;
      height = pond.level;
    }
  }
  return highest;
}
function compose(p: WaterPosition, sea: () => WaterSample): WaterSample {
  const sample: WaterSample = excludedAt(p) ? { ...flat(p), height: -Infinity, body: 'dry', bodyId: 'dry' } : sea();
  const pond = pondAbove(p, sample.height);
  if (!pond) return sample;
  return {
    height: pond.level,
    verticalVelocity: 0,
    bedHeight: pond.bedAt(p),
    body: 'pond',
    bodyId: pond.id,
    valid: true,
    age: 0,
    normal: [0, 0],
  };
}

export const waterField = {
  get moving() {
    return provider !== null;
  },
  install(next: WaterProvider) {
    provider = next;
    return () => {
      if (provider === next) provider = null;
    };
  },
  registerPond(pond: Pond) {
    ponds.set(pond.id, pond);
    pondList = Array.from(ponds.values());
    return () => {
      if (ponds.get(pond.id) !== pond) return;
      ponds.delete(pond.id);
      pondList = Array.from(ponds.values());
    };
  },
  pond(id: string) {
    return ponds.get(id);
  },
  opticalPondAt(p: WaterPosition, padding: number) {
    for (const pond of ponds.values()) {
      const e = pond.ellipse;
      if (!e || !pond.contains({ x: e.x, y: p.y, z: e.z })) continue;
      const q = ((p.x - e.x) / (e.rx + padding)) ** 2 + ((p.z - e.z) / (e.rz + padding)) ** 2;
      if (q < 1) return pond;
    }
    return undefined;
  },
  excludeSea(id: string, contains: (p: WaterPosition) => boolean) {
    exclusions.set(id, contains);
    exclusionList = Array.from(exclusions.values());
    return () => {
      if (exclusions.get(id) !== contains) return;
      exclusions.delete(id);
      exclusionList = Array.from(exclusions.values());
    };
  },
  sampleAt(id: string, p: WaterPosition): WaterSample {
    return compose(p, () => (provider ? provider.sampleAt(id, p) : flat(p)));
  },
  // Non-authoritative synchronous contact/decoration lookup: nearby fresh sample or mean sea/pond.
  // A preview traces many hypothetical points in one frame; it must not fill the live consumer table with them.
  nearby(p: WaterPosition): WaterSample {
    return compose(p, () => (provider ? provider.nearby(p) : flat(p)));
  },
  surfaceAt(x: number, z: number) {
    // Height-only callers query the column from above. Callbacks can query a second column.
    const surfacePoint = { x, y: Infinity, z };
    let height = -Infinity;
    if (!excludedAt(surfacePoint)) {
      height = provider ? (provider.surfaceAt?.(x, z) ?? provider.nearby(surfacePoint).height) : SEA;
    }
    return pondAbove(surfacePoint, height)?.level ?? height;
  },
  invalidate(id: string) {
    provider?.invalidate(id);
  },
  forget(id: string) {
    provider?.forget(id);
  },
};
