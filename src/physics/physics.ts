import { HALF, CELL, FIXED, INTERP_MS, SEND_MS, HEAD_OFFSET, PLAYER_MASS, PLAYER_R, CAVE_GROUP, SCENERY_GROUP, LOCAL_PLAYER_GROUP } from '../constants.ts';
import { BODY, material, createBody, addBody, teleport, teleportCount, getMask, setMask } from './engine.ts';
import { groundHeight, heights } from '../island/heights.ts';
import type { Body } from './engine.ts';

// The physics world lives in ./engine.ts, the only module that imports a physics library.

// Moves a kinematic body to where it should be by the next step, as a speed so what it touches is pushed; a long way off,
// it jumps there.
export function chaseKinematic(body: Body, x: number, y: number, z: number) {
  const p = body.position;
  const dx = x - p.x,
    dy = y - p.y,
    dz = z - p.z;
  if (dx * dx + dy * dy + dz * dz > 36) {
    teleport(body, x, y, z);
    body.velocity.set(0, 0, 0);
  } else body.velocity.set(dx / FIXED, dy / FIXED, dz / FIXED);
}

// A contact uses the product of its two materials' values (ground is neutral): ball on ground 0.6 / 0.55.
export const groundMat = material('ground', { friction: 1, restitution: 1 });
export const playerMat = material('player', { friction: 0, restitution: 0 });
export const ballMat = material('ball', { friction: 0.6, restitution: 0.55 });

// Collision groups. Static scenery (the ground, trees, rocks, POI structures) is its own group so bodies that never
// need it can skip it: kinematic bodies (they are moved by code, so contacts with static things are wasted work) and
// anyone underground (the caves switch players and the ball to the CAVE group's colliders instead of the ground).
export const GROUP = { DEFAULT: 1, SCENERY: SCENERY_GROUP, CAVE: CAVE_GROUP, LOCAL_PLAYER: LOCAL_PLAYER_GROUP };
export const NOT_SCENERY = ~(GROUP.SCENERY | GROUP.CAVE); // mask for bodies moved by code
// A conservative catch-up threshold: even sprinting at 9.5 m/s while falling at the
// controller's 20 m/s cap is below 30 m/s (src/entities/player/state.ts).
const RELOCATION_SPEED = 30;

// A placement can precede the matching remote pose by a send interval and the interpolation delay.
const PLACEMENT_STEPS = Math.ceil((INTERP_MS + SEND_MS) / (1000 * FIXED));

const FALL_SAMPLE_STEPS = Math.ceil(INTERP_MS / (1000 * FIXED));
const PLAYER_HEIGHT = HEAD_OFFSET + 2 * PLAYER_R;

function playerSpheresOverlap(dx: number, dy: number, dz: number) {
  const height = Math.abs(dy);
  return Math.hypot(dx, Math.min(height, Math.abs(height - HEAD_OFFSET)), dz) < 2 * PLAYER_R;
}

// A kinematic Buddy can appear inside ours when either page places a player. Only arm
// contact once the two bodies are clear. Already-solid players keep their ordinary nudge.
export function remotePlayerContact(proxy: Body) {
  const recentHeights = new Float64Array(FALL_SAMPLE_STEPS);
  let heightIndex = 0;
  let waiting = true;
  let placementSteps = 0;
  let lastLocal: Body | null = null;
  let localTeleports = -1;
  let proxyTeleports = -1;
  return (local: Body | null, sharedRide: boolean) => {
    const disabled = sharedRide || !local || !(getMask(local) & GROUP.DEFAULT);
    const placedLocal = local ? teleportCount(local) : -1;
    const placedProxy = teleportCount(proxy);
    const v = proxy.velocity;
    const relocating = Math.hypot(v.x, v.y, v.z) > RELOCATION_SPEED;
    // A long fall moves the proxy down a whole Buddy within the interpolation buffer.
    // Compare poses across that interval: a single chase step can stand still or catch up several frames at once.
    const nextY = proxy.position.y + v.y * FIXED;
    if (placedProxy !== proxyTeleports) recentHeights.fill(proxy.position.y);
    const fallingIn = recentHeights[heightIndex]! - nextY >= PLAYER_HEIGHT;
    recentHeights[heightIndex] = nextY;
    heightIndex = (heightIndex + 1) % FALL_SAMPLE_STEPS;
    if (fallingIn || local !== lastLocal || placedLocal !== localTeleports || placedProxy !== proxyTeleports)
      placementSteps = PLACEMENT_STEPS;
    if (relocating || disabled) waiting = true;
    lastLocal = local;
    localTeleports = placedLocal;
    proxyTeleports = placedProxy;
    if (local && (waiting || placementSteps > 0) && !disabled && !relocating) {
      const a = local.position;
      const b = proxy.position;
      const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
      // A stale pose is clear until its chase step enters the local body. Check before Rapier applies that impulse.
      waiting = playerSpheresOverlap(dx, dy, dz) ||
        (placementSteps > 0 && playerSpheresOverlap(dx + v.x * FIXED, dy + v.y * FIXED, dz + v.z * FIXED));
    }
    if (placementSteps > 0) placementSteps--;
    let mask = NOT_SCENERY;
    if (sharedRide) mask = 0;
    else if (!disabled && waiting) mask &= ~GROUP.LOCAL_PLAYER;
    if (getMask(proxy) !== mask) setMask(proxy, mask);
  };
}

// Height of the ground below a point. The terrain, unless a feature with ground under the terrain (the caves) says
// the point is underground. `netted(x, z)`: false where a feature owns what is below the terrain (the caves have their
// own safety net), so the fall-through net (catchFallThrough) leaves bodies there alone.
export const groundProbe = {
  under: (x: number, _y: number, z: number) => groundHeight(x, z),
  netted: (_x: number, _z: number) => true, // oxlint-disable-line no-unused-vars -- the caves replace it
};

// The physics engine has no continuous collision: a sphere that moves more than its radius in one step can end up with its
// centre under the heightfield, and the contact then pushes it out the bottom. Falls are capped below that speed
// (src/entities/player/state.ts: 0.33 m a step against a 0.45 m radius), and anything that still gets through is put back
// on top.
const NET_DEPTH = 0.1; // m of centre below the surface that counts as through (bilinear vs the heightfield's triangles)
export function catchFallThrough(body: Body, r: number, under = groundProbe.under) {
  const p = body.position;
  if (!groundProbe.netted(p.x, p.z)) return;
  const g = under(p.x, p.y, p.z);
  if (p.y > g - NET_DEPTH) return;
  teleport(body, p.x, g + r, p.z);
  if (body.velocity.y < 0) body.velocity.y = 0;
}

export const terrainBody = createBody({
  material: groundMat,
  group: GROUP.SCENERY,
  position: { x: -HALF, y: 0, z: HALF },
  shapes: [{ kind: 'heightfield', heights, cell: CELL }],
});
addBody(terrainBody);

// A player's body: yours (dynamic), or a remote's (kinematic: moved by the network, not by the ground).
export function makePlayerBody(kinematic: boolean) {
  return createBody({
    mass: kinematic ? 0 : PLAYER_MASS,
    type: kinematic ? BODY.KINEMATIC : BODY.DYNAMIC,
    group: kinematic ? undefined : LOCAL_PLAYER_GROUP,
    material: playerMat,
    fixedRotation: true,
    mask: kinematic ? NOT_SCENERY : -1,
    shapes: [
      { kind: 'sphere', r: PLAYER_R },
      { kind: 'sphere', r: PLAYER_R, offset: { x: 0, y: HEAD_OFFSET, z: 0 } },
    ],
  });
}

/** A static body of spheres, not yet in the world: for an entity's `bodies`. */
export function staticSpheresBody(spheres: { x: number; y: number; z: number; r: number }[]) {
  // Centre the body on its spheres: the broadphase culls by a bounding sphere around body.position.
  let cx = 0,
    cy = 0,
    cz = 0;
  for (const s of spheres) {
    cx += s.x / spheres.length;
    cy += s.y / spheres.length;
    cz += s.z / spheres.length;
  }
  return createBody({
    material: groundMat,
    group: GROUP.SCENERY,
    position: { x: cx, y: cy, z: cz },
    shapes: spheres.map((s) => ({ kind: 'sphere', r: s.r, offset: { x: s.x - cx, y: s.y - cy, z: s.z - cz } })),
  });
}
