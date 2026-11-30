// The only runtime door: compiled data becomes owned meshes, bodies and seat registrations.
// Local only. Seat authority, ids and registration lifetime retain the existing seat service's contract.
import * as THREE from 'three/webgpu';
import { WALKABLE_NY } from '../constants.ts';
import { compiled } from './catalogue.ts';
import workshop from '../../content/built/levels/workshop.json' with { type: 'json' };
import gorge from '../../content/built/levels/gorge.json' with { type: 'json' };
import { names } from './names.ts';
import type { BuilderName } from './names.ts';
import type { Attach, Placement, PrefabKey, Vec3 } from './types.ts';
import { loadLevelArtifact, validatePlacement, validatePrefab, validateColliderWorldTransforms } from './validate.ts';
import './builders/seat-chair.ts';
import './builders/scenery-prop.ts';
import './builders/scenery-tree.ts';
import { collidersOf, type Lean } from './scenery.ts';
import './builders/greybox-box.ts';
import './builders/town-court.ts';
import './builders/workshop-parts.ts';
import './builders/shop-parts.ts';
import './builders/curio-parts.ts';
import './builders/museum-parts.ts';
import './builders/museum-exhibit.ts';
import './builders/house-parts.ts';
import './builders/room-shell.ts';
import './builders/room-proxy.ts';
import './builders/boogler-statue.ts';
import './builders/statue-scaffold.ts';
import './builders/town-green-kerb.ts';
import './builders/halt-parts.ts';
import './builders/halt-ramp.ts';
import './builders/halt-lever.ts';
import './builders/halt-attachment.ts';
import './builders/till-parts.ts';
import './builders/yoke-block.ts';
import './builders/loader-parts.ts';
import './builders/coach-parts.ts';
import './builders/roundhouse-bay.ts';
import './builders/roundhouse-table.ts';
import './builders/poi-lighthouse.ts';
import './builders/poi-windmills.ts';
import './builders/poi-caves.ts';
import './builders/lookout.ts';
import './builders/ring-island.ts';
import './builders/mushrooms.ts';
import './builders/secrets.ts';
import './builders/terrain-kit.ts';
import type { Interactable } from '../player/hands.ts';
import type { Part } from '../render/part-geometry.ts';
import { builders, type ConstructionBuild, type Piece } from './builders.ts';
import { CAVE_GROUP } from '../constants.ts';
import { makeGreyboxLabel } from './builders/greybox-label.ts';
import { registerSeat, type Seat } from '../entities/railway/seat.ts';
import { ROOM_GROUP, staticBody } from '../place/land.ts';
import { forEachContact, capsuleOverlaps, type Body, type Shape } from '../physics/engine.ts';
import { createLiftOrWait, type Clearing, type Solid } from '../place/clearance.ts';
import type { OwnedView } from '../render/owned-view.ts';
import type { Platform } from '../physics/platforms.ts';

const room = loadLevelArtifact(workshop, compiled.prefabs);
export const workshopChair = room.placements[0]!;
const gorgeLevel = loadLevelArtifact(gorge, compiled.prefabs);
export const gorgePlacements = gorgeLevel.placements;
let lifter: ReturnType<typeof createLiftOrWait> | undefined;
/** Switches solids on where a player can be: lift or wait, never push (src/place/clearance.ts, with the engine's real
 * overlap query; decision d-2026-11-24-door-export-clearance-helper). A record's solids and setEnabled, or any other. */
export function liftOrWait<S extends Solid>(
  solids: readonly S[],
  body: Parameters<NonNullable<typeof lifter>>[1],
  o: Parameters<NonNullable<typeof lifter>>[2],
): Clearing<S> {
  lifter ??= createLiftOrWait(capsuleOverlaps); // on first use: loading the door builds nothing
  return lifter(solids, body, o);
}
/** Whether a walkable face of this enabled record supports the body this step. */
export function supportsBody(record: { bodies: readonly Body[] }, body: Body) {
  let supported = false;
  forEachContact(
    body,
    (_nx, ny, _nz, other) => {
      supported = ny > WALKABLE_NY && record.bodies.includes(other);
      return supported;
    },
    { support: true },
  );
  return supported;
}
for (const name of names.builders)
  if (!builders.has(name as BuilderName)) throw new Error(`prefabs: missing builder ${name}`);
const euler = (v: Vec3 = [0, 0, 0]) => new THREE.Euler(v[1], v[0], v[2], 'YXZ');

type PrefabBatch = { key: PrefabKey; owner: OwnedView; mesh: THREE.InstancedMesh; slots: Set<number> };
/** One owner-local shared draw, including legacy boxes until their conversion. Instances keep their own lifetime. */
export function createPrefabBatch(key: PrefabKey, count: number, owner: OwnedView): PrefabBatch {
  if (!owner.alive) throw new Error('prefabs: cannot batch for a disposed owner');
  const def = compiled.prefabs[key];
  if (!def || !('builder' in def.visual) || !def.visual.batch) throw new Error('prefabs: expected batched builder');
  const mesh = builders.get(def.visual.builder)!({ ...def.visual.params, count });
  if (!(mesh instanceof THREE.InstancedMesh)) throw new Error('prefabs: batch builder must return InstancedMesh');
  // A fresh instance is disabled until setEnabled(true), including slots not instantiated yet.
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < mesh.count; i++) mesh.setMatrixAt(i, hidden);
  mesh.instanceMatrix.needsUpdate = true;
  mesh.name = def.visual.batch;
  owner.add(mesh);
  return { key, owner, mesh, slots: new Set() };
}

export function instantiate(
  key: PrefabKey,
  placement: Placement,
  options: {
    owner: OwnedView;
    gates?: Readonly<Record<string, () => boolean>>;
    batch?: { target: PrefabBatch; index: number };
    /** The existing moving platform owns physics; its drawn frame owns this record's root. */
    parent?: { platform: Platform; root: THREE.Object3D; frame?: THREE.Object3D };
    texts?: Readonly<Record<string, readonly string[]>>;
    /** Custom icon/count paint on record-owned signs; construction and repaint lifetime stay here. */
    paintLabel?: Parameters<typeof makeGreyboxLabel>[2];
    /** Override the painted face dimensions without scaling the post or lifting the face off its footing. */
    labelSize?: { w: number; h: number };
    makeLabel?: (attachment: Extract<Attach, { kind: 'label' }>, key: string) => THREE.Object3D;
    handlers?: Readonly<Record<string, (placement: Placement) => Interactable[]>>;
    /** Static scenery: the caller never moves or re-parents the root, its visual or the owner's root, so their matrices
     * are computed once here (as render/instances.ts freezeInPlace). Visibility and setEnabled still work. Not with a moving `parent`. */
    still?: boolean;
  },
) {
  const owner = options.owner;
  if (!owner.alive) throw new Error('prefabs: cannot instantiate for a disposed owner');
  const def = compiled.prefabs[key];
  if (!def || placement.prefab !== key) throw new Error(`prefabs: unknown or mismatched prefab ${key}`);
  validatePrefab(def);
  validatePlacement(placement, compiled.prefabs);
  const parent = options.parent;
  if (parent && (!placement.parent || placement.parent !== parent.platform.id))
    throw new Error('prefabs: moving parent id mismatch');
  if (parent && def.colliders.length) throw new Error('prefabs: moving colliders await their conversion');
  if (parent && options.still) throw new Error('prefabs: a still record cannot ride a moving parent');
  if (!parent && Object.values(def.attach ?? {}).some((a) => a.kind === 'seat' && a.anchorView))
    throw new Error('prefabs: anchored seat needs moving parent');
  // GLB records (step 12) are loaded and animated by their owning views; materials have no authored users yet.
  // Both fail closed here until a conversion step mounts them.
  if ('asset' in def.visual || def.material)
    throw new Error('prefabs: asset and material implementations await their conversion steps');
  const batch = options.batch;
  const parts = 'builder' in def.visual ? def.visual.instances : undefined;
  const slots = parts?.length ?? 1;
  const batchVisual = batch && compiled.prefabs[batch.target.key]?.visual;
  if ('builder' in def.visual && def.visual.batch) {
    if (
      !batch ||
      batch.target.owner !== owner ||
      !batchVisual ||
      !('builder' in batchVisual) ||
      batchVisual.builder !== def.visual.builder ||
      batchVisual.batch !== def.visual.batch ||
      !Number.isInteger(batch.index) ||
      batch.index < 0 ||
      batch.index + slots > batch.target.mesh.count ||
      Array.from({ length: slots }, (_, i) => batch.target.slots.has(batch.index + i)).some(Boolean)
    )
      throw new Error('prefabs: missing, mismatched or occupied batch slot');
  } else if (batch) throw new Error('prefabs: unexpected batch');
  const labels = Object.entries(def.attach ?? {}).flatMap(([name, a]) => {
    if (a.kind !== 'label') return [];
    const key = placement.labels![name]!;
    const lines = options.texts && Object.hasOwn(options.texts, key) ? options.texts[key] : undefined;
    if (!options.makeLabel && (!lines?.length || lines.some((line) => typeof line !== 'string')))
      throw new Error(`prefabs: missing label text ${key}`);
    return [{ a, lines, key, name }];
  });
  const repaints = new Map<string, (lines: readonly string[]) => void>();
  const gates = new Map<string, () => boolean>();
  const handlers: (() => Interactable[])[] = [];
  for (const interaction of def.interactions ?? []) {
    if (interaction.action !== 'seat.sit') {
      const handler =
        options.handlers && Object.hasOwn(options.handlers, interaction.action)
          ? options.handlers[interaction.action]
          : undefined;
      if (typeof handler !== 'function') throw new Error('prefabs: missing interaction implementation');
      handlers.push(() => handler(placement));
      continue;
    }
    if (!interaction.at || def.attach?.[interaction.at]?.kind !== 'seat')
      throw new Error('prefabs: seat action needs seat attachment');
    if (interaction.gate) {
      const gate =
        options.gates && Object.hasOwn(options.gates, interaction.gate) ? options.gates[interaction.gate] : undefined;
      if (typeof gate !== 'function') throw new Error(`prefabs: missing gate ${interaction.gate}`);
      gates.set(interaction.at, gate);
    }
  }
  // Preflight the ACTUAL owner + placement world frame, before allocating a root, visual, seat or body.
  const localMatrix = new THREE.Matrix4().compose(
    new THREE.Vector3().fromArray(placement.pos),
    new THREE.Quaternion().setFromEuler(euler(placement.rot)),
    new THREE.Vector3().fromArray(placement.scale ?? [1, 1, 1]),
  );
  owner.root.updateWorldMatrix(true, false);
  const matrixWorld = parent ? localMatrix : new THREE.Matrix4().multiplyMatrices(owner.root.matrixWorld, localMatrix);
  const e = matrixWorld.elements;
  const translationOnly = matrixWorld.equals(new THREE.Matrix4().makeTranslation(e[12]!, e[13]!, e[14]!));
  const colliderBases = validateColliderWorldTransforms(def.colliders, [
    [
      [e[0]!, e[1]!, e[2]!],
      [e[4]!, e[5]!, e[6]!],
      [e[8]!, e[9]!, e[10]!],
    ],
  ]);
  // Compose in full precision. The final world frame already preserves the chair golden's literal values.
  const world = (at: Vec3) => new THREE.Vector3().fromArray(at).applyMatrix4(matrixWorld);
  const pose = (at: Vec3, yaw: number) => {
    const p = world(at);
    // An untranslated facing in the moving frame is already authored exactly; do not round-trip its yaw.
    if (parent && !placement.rot) return { x: p.x, y: p.y, z: p.z, yaw };
    const facing = new THREE.Vector3(0, 0, 1)
      .applyQuaternion(new THREE.Quaternion().setFromEuler(euler([yaw, 0, 0])))
      .transformDirection(matrixWorld);
    return { x: p.x, y: p.y, z: p.z, yaw: Math.atan2(facing.x, facing.z) };
  };
  const recipes: { shape: Shape; at: THREE.Vector3; q?: THREE.Quaternion; group?: number }[] = [];
  const identityOwner = owner.root.matrixWorld.equals(new THREE.Matrix4());
  for (const [i, c] of def.colliders.entries()) {
    // Use the checked collider basis itself: rotations can permute unequal world-axis lengths.
    const [x, y, z] = colliderBases[i]!;
    const q = new THREE.Quaternion(),
      scale = new THREE.Vector3();
    new THREE.Matrix4()
      .set(x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, 0, 0, 0, 1)
      .decompose(new THREE.Vector3(), q, scale);
    // With an identity owner and no collider rotation, retain the authored TRS exactly rather than
    // introducing decomposition ulps. The full world basis above still validates every collider first.
    if (!c.rot && identityOwner) {
      q.setFromEuler(euler(placement.rot));
      scale.fromArray(placement.scale ?? [1, 1, 1]);
    }
    const add = (shape: Shape, at = c.at) =>
      recipes.push({
        shape,
        at: world(at),
        ...(placement.rot || q.x || q.y || q.z ? { q } : {}),
        ...(c.group === 'room' ? { group: ROOM_GROUP } : c.group === 'cave' ? { group: CAVE_GROUP } : {}),
      });
    switch (c.shape) {
      case 'box':
        add({ kind: 'box', hx: c.half[0] * scale.x, hy: c.half[1] * scale.y, hz: c.half[2] * scale.z });
        break;
      case 'sphere':
        add({ kind: 'sphere', r: c.r * scale.x });
        break;
      case 'trunk':
        add({ kind: 'cylinder', rTop: c.r * scale.x, rBottom: c.r * scale.x, h: c.h * scale.y, segments: 12 });
        break;
      case 'cylinder':
        add({
          kind: 'cylinder',
          rTop: c.rTop * scale.x,
          rBottom: c.rBottom * scale.x,
          h: c.h * scale.y,
          segments: c.segments,
        });
        break;
      case 'trunk-chain': {
        const lean = placement.params?.lean as Lean | undefined;
        if (
          !lean ||
          ![lean.angle, lean.amount, lean.height].every((n) => typeof n === 'number' && Number.isFinite(n)) ||
          lean.height <= 0
        )
          throw new Error('prefabs: trunk-chain needs finite lean and positive height');
        // The direct scatter path adds world height before each joint's lift. Translating
        // already-lifted local spheres changes the last bits, so retain that order here.
        const spheres = collidersOf(
          { ...def, colliders: [c] },
          { x: translationOnly ? e[12]! : 0, h: translationOnly ? e[13]! : 0, z: translationOnly ? e[14]! : 0, lean },
        );
        for (const s of spheres) {
          const shape = { kind: 'sphere' as const, r: s.r * scale.x };
          if (translationOnly)
            recipes.push({
              shape,
              at: new THREE.Vector3(s.x, s.y, s.z),
              ...(c.group === 'room' ? { group: ROOM_GROUP } : {}),
            });
          else add(shape, [s.x, s.y, s.z]);
        }
        break;
      }
      case 'trimesh':
        add({
          kind: 'trimesh',
          vertices: c.vertices.map((n, i) => n * scale.getComponent(i % 3)),
          indices: [...c.indices],
        });
        break;
      case 'capsule':
        // No capsule shape in today's staticBody API; do not silently approximate a future record.
        throw new Error('prefabs: capsule implementation awaits an authored user');
    }
  }
  let enabled = false,
    disposed = false;
  const root = new THREE.Group();
  const construction: ConstructionBuild['construction'][] = [];
  const furnishingParts: Part[] = [],
    pieces: Piece[] = [],
    glass: { x: number; y: number; z: number }[] = [];
  root.visible = enabled;
  root.position.fromArray(placement.pos);
  root.rotation.copy(euler(placement.rot));
  root.scale.fromArray(placement.scale ?? [1, 1, 1]);
  if ('builder' in def.visual) {
    for (let i = 0; i < slots; i++) {
      const visual = builders.get(def.visual.builder)!(
        { ...def.visual.params, ...placement.params },
        batch ? { mesh: batch.target.mesh, index: batch.index + i } : undefined,
        placement,
      );
      if ('construction' in visual) {
        if (batch || parent || placement.rot || placement.scale || placement.pos.some((v) => v !== 0))
          throw new Error('prefabs: construction parts require an identity local placement');
        construction.push(visual.construction);
      } else if ('pieces' in visual) {
        if (batch || parent) throw new Error('prefabs: pieces are merged by their owner, never batched or carried');
        for (const piece of visual.pieces)
          pieces.push({ ...piece, matrix: localMatrix.clone().multiply(piece.matrix) });
      } else if ('parts' in visual) {
        if (batch || placement.rot || placement.scale || placement.pos.some((v) => v !== 0))
          throw new Error('prefabs: merged parts require an identity local placement');
        furnishingParts.push(...visual.parts);
        glass.push(...(visual.glass ?? []));
      } else if ('object' in visual) {
        root.add(visual.object);
        owner.cleanup(visual.dispose);
      } else if (!batch) root.add(visual);
      else batch.target.slots.add(batch.index + i);
    }
  }
  for (const { a, lines, key, name } of labels) {
    if (options.makeLabel) root.add(options.makeLabel(a, key));
    else {
      const label = makeGreyboxLabel(options.labelSize ? { ...a, ...options.labelSize } : a, lines!, options.paintLabel);
      root.add(label.mesh);
      owner.cleanup(label.dispose);
      repaints.set(name, label.repaint);
    }
  }
  owner.add(root);
  if (parent) parent.root.add(root);
  root.updateWorldMatrix(true, true, options.still === true);
  // render/instances.ts freezeInPlace, inline: audit tests run this file with its imports bound by hand.
  if (options.still)
    root.traverse((o) => {
      o.matrixAutoUpdate = false;
      o.matrixWorldAutoUpdate = false;
    });
  const bodies: Body[] = [],
    seats: Seat[] = [],
    unseats: (() => void)[] = [];
  const soleSeat = Object.values(def.attach ?? {}).filter((a) => a.kind === 'seat').length === 1;
  for (const [name, a] of Object.entries(def.attach ?? {})) {
    if (a.kind !== 'seat') continue;
    const seat: Seat = {
      id:
        a.idSuffix !== undefined ? `${placement.id}${a.idSuffix}` : soleSeat ? placement.id : `${placement.id}/${name}`,
      group: a.group ?? placement.id,
      ...(parent ? { platform: parent.platform, ...(parent.frame ? { frame: parent.frame } : {}) } : {}),
      ...(a.anchorView ? { anchorView: true } : {}),
      at: pose(a.at, a.yaw),
      exit: pose(a.exit, a.yaw),
      available: gates.get(name) ?? (() => true),
      ...(a.forward === undefined ? {} : { forward: a.forward }),
      ...(a.perch === undefined ? {} : { perch: a.perch }),
    };
    seats.push(seat);
    unseats.push(registerSeat(seat));
  }
  function setEnabled(on: boolean) {
    if (disposed || on === enabled) return;
    enabled = on;
    root.visible = on;
    if (batch) {
      for (let i = 0; i < slots; i++) {
        const part = parts?.[i];
        const matrix = part
          ? localMatrix
              .clone()
              .multiply(
                new THREE.Matrix4().compose(
                  new THREE.Vector3().fromArray(part.pos),
                  new THREE.Quaternion().setFromEuler(euler(part.rot)),
                  new THREE.Vector3().fromArray(part.scale ?? [1, 1, 1]),
                ),
              )
          : localMatrix;
        batch.target.mesh.setMatrixAt(batch.index + i, on ? matrix : new THREE.Matrix4().makeScale(0, 0, 0));
      }
      batch.target.mesh.instanceMatrix.needsUpdate = true;
      batch.target.mesh.computeBoundingBox();
      batch.target.mesh.computeBoundingSphere();
    }
    if (on) for (const r of recipes) bodies.push(owner.addBody(staticBody(r.shape, r.at, r.q, r.group)));
    else {
      for (const body of bodies) owner.removeBody(body);
      bodies.length = 0;
    }
  }
  function dispose() {
    if (disposed) return;
    setEnabled(false);
    disposed = true;
    for (const unseat of unseats) unseat();
    if (batch) for (let i = 0; i < slots; i++) batch.target.slots.delete(batch.index + i);
    root.removeFromParent();
  }
  owner.cleanup(dispose);
  return {
    root,
    parts: furnishingParts,
    /** Builder pieces in the owner's frame, for the owner to merge with its area's other pieces. */
    pieces,
    construction,
    glass,
    targets: () => (enabled && !disposed ? handlers.flatMap((handler) => handler()) : []),
    bodies,
    /** The solids this record makes while enabled, in order. Offsets and rotations use the parent's frame
     * for parented placements and the world frame otherwise. Mount clearance can read them before bodies exist. */
    solids: recipes.map((r): Shape => ({
      ...r.shape,
      offset: { x: r.at.x, y: r.at.y, z: r.at.z },
      ...(r.q ? { rotation: { x: r.q.x, y: r.q.y, z: r.q.z, w: r.q.w } } : {}),
    })),
    seats,
    attach(name: string): { definition: Attach; at: THREE.Vector3 } {
      const a = def.attach?.[name];
      if (!a) throw new Error(`prefabs: missing attachment ${name}`);
      return { definition: a, at: parent ? root.localToWorld(new THREE.Vector3().fromArray(a.at)) : world(a.at) };
    },
    /** Repaint a standing label's words in place (a count that moves); labels built by `makeLabel` are the caller's. */
    relabel(name: string, lines: readonly string[]) {
      const repaint = repaints.get(name);
      if (!repaint) throw new Error(`prefabs: no repaintable label ${name}`);
      if (!lines.length || lines.some((line) => typeof line !== 'string'))
        throw new Error(`prefabs: missing label text ${name}`);
      repaint(lines);
    },
    setEnabled,
    dispose,
  };
}
