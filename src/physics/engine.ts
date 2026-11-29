// The physics facade (docs/plans/done/rapier.md): the only door to a physics library. Game code builds bodies from plain
// shape descriptions and reads and writes the body fields every backend keeps: position, velocity, angularVelocity,
// force, quaternion, interpolatedPosition (the pose to draw, between the last two fixed steps). Use only their x, y, z
// (w) and set(): no backend's own vector methods.
//
// The engine is Rapier (./backend-rapier.ts, WASM). `physicsReady` resolves once its WASM is in; main.ts waits for it.
//
//   createBody({ mass, type, material, group, mask, response, position, rotation, shapes })   not yet in the world
//   setShapes(body, shapes)        replace its shapes (a thing that changes size); mass and bounds follow
//   getMask(body), setMask(body, mask)   which collision groups it collides with (the caves swap them)
//   setCcd(body, on)               continuous collision, on for every dynamic body
//   setMotion(body, 'dynamic' | 'kinematic', response, mass)   switch how it moves; kinematic stops it (response:
//                                  pushes; mass: set it too)
//   addBody(body), removeBody(body), teleport(body, x, y, z)
//   material(name, { friction, restitution })   a contact uses the product of its two materials' values
//   onPreStep(fn, { order }), onPostStep(fn, { order })   around every fixed step: lower order first, ties in
//                                  registration order. The game's orders are pinned (table: src/loop.ts); no order runs last
//   stepPhysics(dt)                fixed 60 Hz steps for dt seconds (up to 4), main.ts only
//   stepFixed()                    exactly one fixed step, hooks included (scenarios that drive physics by hand)
//   forEachContact(body, fn, { sinceStepStart?, support? })   fn(nx, ny, nz, other) for each touching contact; normal points into
//                                  `body`. sinceStepStart also requires this pair to overlap before the latest
//                                  integration, after pre-step edits. support admits the solver
//                                  envelope (2 mm) at both poses; default bounce/contact queries stay strict.
//   raycastClosest(from, to, { mask, skipBackfaces }, hit)   true on a hit; hit.distance, hitPointWorld, hitNormalWorld
//   sweepSphere(from, to, r, { mask, thin })   metres a sphere of radius r moves from `from` towards `to` before it touches
//                                  something static (what moves and sensors don't count, nor does anything it starts inside);
//                                  -1 if clear. thin: 'skip' or 'only' for shapes under 1.6 m across (trunks, posts).
//                                  For a camera arm, line of sight, placing
//   capsulePenetrates(at, r, up, mask)   tests the capsule above its lower sphere centre against indexed scenery.
//   capsuleOverlaps(at, r, up, against)   whether a body of two spheres of radius r, at `at` and `up` over it (taken as
//                                  one capsule), overlaps `against`: one shape placed in the world but not built there
//                                  (a solid about to switch on), or { of: body }: every static or kinematic body that
//                                  body meets (groups paired both ways, as the solver pairs them; itself never),
//                                  added this frame included (sensors and free movers don't count), by the same test.
//                                  Touching a surface or a sphere's centre inside counts; a trimesh holds a point only
//                                  under one of its faces (a closed prism's inside, an open land's footprint); a
//                                  heightfield by Rapier's contact only (more than 1 cm into its surface; resting on it
//                                  is clear; a body wholly under one is not met: a lift starts where the solver holds it).
//                                  True for everything until physicsReady: nothing can be measured yet.
//                                  For src/place/clearance.ts, through src/prefab/instantiate.ts
//   physicsTime()                  seconds of simulated time
//   physicsClock(), setPhysicsClock(c)   that time and what's left under a step, for a replay to start from
//                                  (src/debug/record.ts writes it): sea state follows the time, and the steps a frame holds the rest
//   stepAlpha()                    how far the drawn frame is between the last two fixed steps (0..1), for poses
//                                  interpolatedPosition does not cover (a platform's yaw)
//   forEachStatic(mask, fn)        fn(body, shapes) for each static body in a group of `mask`, with the shapes it was
//                                  built from (src/guest/collision.ts triangulates them; heightfields included)
import { bindToySweep } from './toy-clearance.ts';
import * as rapier from './backend-rapier.ts';

export type V3 = { x: number; y: number; z: number };
export type Quat = { x: number; y: number; z: number; w: number };
type Placed = { offset?: V3; rotation?: Quat };
export type Shape = Placed &
  (
    | { kind: 'sphere'; r: number }
    | { kind: 'box'; hx: number; hy: number; hz: number }
    | { kind: 'cylinder'; rTop: number; rBottom: number; h: number; segments: number }
    | { kind: 'trimesh'; vertices: ArrayLike<number>; indices: ArrayLike<number> }
    // heights[i][j]: i steps +x, j steps -z, `cell` metres apart, from the body's position (the i = 0, j = 0 corner)
    | { kind: 'heightfield'; heights: number[][]; cell: number }
  );
type Vec = V3 & { set(x: number, y: number, z: number): unknown };
export type Body = {
  position: Vec;
  velocity: Vec;
  angularVelocity: Vec;
  force: Vec;
  quaternion: Quat & { set(x: number, y: number, z: number, w: number): unknown };
  interpolatedPosition: Vec;
};
export type BodyKind = 'dynamic' | 'static' | 'kinematic';
export const BODY = { DYNAMIC: 'dynamic', STATIC: 'static', KINEMATIC: 'kinematic' } as const;
export type Material = { name: string };
export type MaterialProps = { friction: number; restitution: number };
export type BodyOptions = {
  mass?: number;
  type?: BodyKind; // default: dynamic with a mass, static without
  material?: Material;
  group?: number;
  mask?: number;
  response?: boolean; // false: reports contacts, pushes nothing (a sensor)
  position?: V3;
  rotation?: Quat;
  shapes?: Shape[];
  fixedRotation?: boolean;
  linearDamping?: number;
  angularDamping?: number;
};
export type StepOpts = { order?: number };
export type RayHit = { hasHit: boolean; distance: number; hitPointWorld: V3; hitNormalWorld: V3 };

const backend = rapier;
export const physicsReady: Promise<void> = backend.ready();

export const createBody: (o?: BodyOptions) => Body = backend.createBody;
export const setShapes: (body: Body, shapes: Shape[]) => void = backend.setShapes;
export const setMotion: (body: Body, motion: 'dynamic' | 'kinematic', response?: boolean, mass?: number) => void =
  backend.setMotion;
export const getMask: (body: Body) => number = backend.getMask;
export const teleportCount: (body: Body) => number = backend.teleportCount;
export const setMask: (body: Body, mask: number) => void = backend.setMask;
export const setCcd: (body: Body, on: boolean) => void = backend.setCcd;
export const addBody: (body: Body) => void = backend.addBody;
export const removeBody: (body: Body) => void = backend.removeBody;
export const teleport: (body: Body, x: number, y: number, z: number) => void = backend.teleport;
export const material: (name: string, props: MaterialProps) => Material = backend.material;
export const onPreStep: (fn: () => void, opts?: StepOpts) => () => void = backend.onPreStep;
export const onPostStep: (fn: () => void, opts?: StepOpts) => void = backend.onPostStep;
export const stepPhysics: (dt: number) => void = backend.stepPhysics;
export const stepFixed: () => void = backend.stepFixed;
export const physicsTime: () => number = backend.physicsTime;
export const physicsClock: () => { time: number; acc: number } = backend.physicsClock;
export const setPhysicsClock: (clock: { time: number; acc: number }) => void = backend.setPhysicsClock;
export const stepAlpha: () => number = backend.stepAlpha;
export const forEachStatic: (mask: number, fn: (body: Body, shapes: Shape[]) => void) => void = backend.forEachStatic;
export const forEachContact: (
  body: Body,
  fn: (nx: number, ny: number, nz: number, other: Body) => boolean | void,
  options?: { sinceStepStart?: boolean; support?: boolean },
) => void = backend.forEachContact;
export const sweepSphere: (from: V3, to: V3, r: number, o: { mask: number; thin: 'skip' | 'only' }) => number =
  backend.sweepSphere;
bindToySweep(sweepSphere);
export const capsuleOverlaps: (at: V3, r: number, up: number, against: Shape | { of: object }) => boolean =
  backend.capsuleOverlaps;
export const capsulePenetrates = backend.capsulePenetrates;
export const rayHit: () => RayHit = backend.rayHit;
export const raycastClosest: (from: V3, to: V3, o: { mask?: number; skipBackfaces?: boolean }, hit: RayHit) => boolean =
  backend.raycastClosest;
