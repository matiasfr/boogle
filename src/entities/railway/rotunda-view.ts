// The generated rotunda pieces stand around their site's table and follow the local view's stage and copies.
import type { OwnedView } from '../../render/owned-view.ts';
import { createPrefabBatch, instantiate } from '../../prefab/instantiate.ts';
import { loadLevelArtifact } from '../../prefab/validate.ts';
import { definitions } from '../../prefab/catalogue.ts';
import type { RoomFacts } from './garage-data.ts';
import { wearsLong, wearsTail } from './cars.ts';
import { LINE2 } from '../../sim/railway-lines.ts';
import { ORIGIN } from '../../place/layout.ts';
import * as THREE from 'three/webgpu';
import {
  bayOccupants,
  COPY_AT,
  copyBays,
  openDoorBays,
  type RotundaSite,
  rotundaBays,
  rotundaPieces,
  rotundaPose,
  rotundaShows,
} from '../../place/rotunda.ts';
import { CONTACT, playerInBoxes } from '../../place/site-clearance.ts';
import { PLAYER_R } from '../../constants.ts';
import { me } from '../../player/state.ts';
import { remotes } from '../../netplay/net.ts';
import { standWhenClear } from './frame-occupied.ts';
import { fittedEngineEra } from '../../sim/railway-train.ts';
import { ENGINE_WHEELS, modernEra, PASSENGER_ENGINES, type PassengerEra } from './engine.ts';

type EngineKit = typeof import('./engine-kit.ts');
/** A copy in its bay (garage step 4): its line, and whether it wears the longer barrel and the Strong flatbed. */
export type BayCopy = { line: number; long: boolean; era?: PassengerEra; flatbed: boolean };
/** m: feet within this of a copy's solid top are lifted onto it as it switches on (the flatbed's deck is a hop up);
 * anyone deeper in it keeps it off until they are clear. */
const STEP_UP = 0.35;

/** Garage step 4: each chip's line whose copy is off the table waits in its bay, wearing its row (line 2's longer or
 * Big boiler and a trade line's Quick the longer barrel; Strong its kit flatbed). */
export const bayCopies = (f: RoomFacts, tableLine = f.tableLine) =>
  f.lines
    .filter((l) => l.line !== tableLine)
    .map((l) => ({
      line: l.line,
      long: wearsLong(l.line, l.row),
      era: modernEra(fittedEngineEra(l.line, l.row)),
      flatbed: l.line !== LINE2 && wearsTail(l.line, l.row),
    }));

/** `kit` draws the works copies' engines in their bays (garage step 4); without it the bays hold none. */
export function createRotundaView(
  owner: OwnedView,
  kit: EngineKit | undefined,
  { site, level }: { site: RotundaSite; level: unknown },
) {
  const placements = new Map(loadLevelArtifact(level, definitions).placements.map((p) => [p.id, p]));
  const batches = new Map<string, { target: ReturnType<typeof createPrefabBatch>; next: number }>();
  for (const placement of placements.values()) {
    const visual = definitions[placement.prefab]!.visual;
    if (!('builder' in visual) || !visual.batch || batches.has(placement.prefab)) continue;
    const count = [...placements.values()].filter((p) => p.prefab === placement.prefab).length;
    batches.set(placement.prefab, { target: createPrefabBatch(placement.prefab, count, owner), next: 0 });
  }
  const pieces = [
    ...rotundaPieces(site),
    { id: 'open-doors', part: 'door' as const, turn: 0 },
    ...bayOccupants(site, { serving: 1 }).waiting.map((turn) => ({
      id: `waiting-${turn}`,
      part: 'waiting' as const,
      turn,
    })),
    ...openDoorBays(site).map((turn) => ({ id: `open-${turn}`, part: 'open' as const, turn })),
    ...copyBays(site).flatMap(({ bay: turn }) => [
      { id: `copy-${turn}`, part: 'copy' as const, turn, era: undefined },
      ...(Object.keys(PASSENGER_ENGINES) as PassengerEra[]).map((era) => ({
        id: `${era}-${turn}`,
        part: 'copy' as const,
        turn,
        era,
      })),
      { id: `flatbed-${turn}`, part: 'flatbed' as const, turn },
    ]),
  ].map((piece) => {
    const placement = placements.get(`rotunda-${site.id}.${piece.id}`);
    if (!placement) throw new Error(`rotunda: the level has no ${piece.id}; run npm run prefabs`);
    const pose = rotundaPose(site, piece.turn);
    const batch = batches.get(placement.prefab);
    const instance = instantiate(
      placement.prefab,
      { ...placement, pos: [pose.x + ORIGIN.x, pose.y, pose.z], rot: [pose.yaw, 0, 0] },
      { owner, ...(batch ? { batch: { target: batch.target, index: batch.next++ } } : {}) },
    );
    instance.root.updateMatrix();
    return {
      piece,
      instance,
      batch: batch?.target,
      index: batch ? batch.next - 1 : 0,
      rest: instance.root.matrix.clone(),
      enabled: false,
      /** A copy's solid held off while a player stands in it (garage step 4): it switches on once they are clear. */
      held: false,
      colliders: definitions[placement.prefab]!.colliders,
    };
  });
  // Garage step 4: each copy's engine, the same parts the table's copy wears (garage-view.ts), facing the table.
  const engines = new Map<
    number,
    {
      root: THREE.Group;
      steam: THREE.Group;
      bodies: Map<PassengerEra, THREE.Group>;
      short: THREE.Mesh[];
      long: THREE.Mesh[];
    }
  >();
  const wheel = new THREE.CylinderGeometry(ENGINE_WHEELS.r, ENGINE_WHEELS.r, 0.12, 16).rotateZ(Math.PI / 2);
  const iron = new THREE.MeshStandardNodeMaterial({ color: '#2c2e34', roughness: 0.55, metalness: 0.5 });
  owner.cleanup(() => {
    wheel.dispose();
    iron.dispose();
  });
  if (kit)
    for (const { bay } of copyBays(site)) {
      const pose = rotundaPose(site, bay);
      const root = new THREE.Group();
      root.position.set(pose.x + ORIGIN.x, pose.y + 0.24, pose.z);
      root.rotation.y = pose.yaw;
      const engine = new THREE.Group();
      engine.position.z = COPY_AT.engine;
      engine.rotation.y = Math.PI;
      root.add(engine);
      const short = [
        kit.enginePart('engine_body'),
        kit.enginePart('engine_boiler', false),
        kit.enginePart('engine_lashing', false),
      ];
      const long = [
        kit.enginePart('engine_body_long'),
        kit.enginePart('engine_boiler_long', false),
        kit.enginePart('engine_lashing_long', false),
      ];
      const rods = kit.enginePart('engine_rods');
      rods.position.y = ENGINE_WHEELS.throw;
      engine.add(...short, ...long, rods, kit.enginePart('engine_stool'), kit.engineDoor(1), kit.engineDoor(-1));
      for (const x of [-0.5, 0.5])
        for (const z of [-1, 1]) {
          const m = new THREE.Mesh(wheel, iron);
          m.position.set(x, ENGINE_WHEELS.r + 0.15, z * ENGINE_WHEELS.z);
          engine.add(m);
        }
      root.visible = false;
      owner.add(root);
      engines.set(bay, { root, steam: engine, bodies: new Map(), short, long });
    }
  let copies = new Map<number, BayCopy>(),
    copiesKey = '',
    restand = false;
  let shown = -1;
  let serving = -1;
  let occupied = new Set<number>();
  let rising = false;
  const matrix = pieces[0]!.rest.clone();
  const point = owner.root.position.clone();
  const shows = (stage: number, piece: (typeof pieces)[number]['piece']) => {
    if (site.grows && stage >= 2 && piece.turn === -2 && piece.part === 'open') return true;
    if (site.grows && stage >= 2 && piece.turn === -2 && piece.part === 'door') return false;
    if (piece.part === 'waiting') return occupied.has(piece.turn);
    if (piece.part === 'copy' || piece.part === 'flatbed') {
      const copy = copies.get(piece.turn);
      return (
        !!copy &&
        (piece.part === 'copy' ? piece.era === copy.era : copy.flatbed) &&
        rotundaBays(site, stage).includes(piece.turn)
      );
    }
    const filled = occupied.has(piece.turn) || copies.has(piece.turn);
    if (piece.part === 'open') return filled && rotundaBays(site, stage).includes(piece.turn);
    if (piece.part === 'door' && filled) return false;
    return rotundaShows(site, stage, piece);
  };
  /** A bay's solids that switch on where a player may stand: its door, its open leaves, a waiting engine and a works
   * copy with its flatbed (garage step 4; the working bay's door and leaves are the Roundhouse view's). Each bay's set
   * switches on as one, by the copies' rule: feet within STEP_UP of a solid's top are lifted onto it; anyone else in
   * it, this tab's player or a friend, keeps the set off until they are clear. Nobody is moved sideways. */
  const guarded = (piece: (typeof pieces)[number]['piece']) =>
    (site.grows && ((piece.turn === -3 && piece.part === 'shell') || (piece.turn === -3.5 && piece.part === 'wall'))) ||
    piece.part === 'waiting' ||
    piece.part === 'open' ||
    piece.part === 'copy' ||
    piece.part === 'flatbed' ||
    (piece.part === 'door' && piece.turn !== 0);
  const sets = [...new Set(pieces.filter((p) => guarded(p.piece)).map((p) => p.piece.turn))].map((turn) =>
    pieces.filter((p) => p.piece.turn === turn && guarded(p.piece)),
  );
  if (!site.grows) {
    for (const p of pieces) if (!guarded(p.piece)) sets.push([p]);
  }
  /** Some guarded piece stands with its solid still off: settle runs each frame until none does. */
  let pending = false;
  /** Whether a set may switch on now, lifting this tab's player onto it when their feet are within a step of a top. */
  type Entry = (typeof pieces)[number];
  /** Either of Buddy's spheres, the body's centre at `p`, overlaps a box of `entry`'s record by more than a rest. */
  function inside(entry: Entry, p: { x: number; y: number; z: number }) {
    return playerInBoxes(entry.instance.root, entry.colliders, p, point);
  }
  /** Whether `coming` (a bay's pieces not yet on) may switch on now, lifting this tab's player onto one when their feet
   * are within STEP_UP of its top and the lifted pose clears every solid on or coming on (never into a roof). */
  function clear(coming: Entry[]) {
    // A friend's drawn pose stands where their collision proxy is (remote-player/index.ts poses both at its target).
    for (const r of remotes.values())
      if (r.entered && r.avatar && coming.some((e) => inside(e, r.avatar!.position))) return false;
    const body = me.body;
    if (!body) return true;
    let lift = -Infinity;
    for (const entry of coming) {
      if (!inside(entry, body.position)) continue;
      const root = entry.instance.root;
      root.worldToLocal(point.set(body.position.x, body.position.y, body.position.z));
      const feet = point.y - PLAYER_R;
      // The top under the feet: the highest box of this piece the player is over, within a step of it.
      const top = Math.max(
        ...entry.colliders.map((box) =>
          box.shape === 'box' && box.at[1] + box.half[1] - STEP_UP <= feet ? box.at[1] + box.half[1] : -Infinity,
        ),
      );
      if (top === -Infinity) return false;
      root.localToWorld(point.set(0, top, 0));
      lift = Math.max(lift, point.y);
    }
    if (lift === -Infinity) return true;
    const to = { x: body.position.x, y: lift + PLAYER_R + CONTACT, z: body.position.z };
    if (pieces.some((e) => (e.enabled || coming.includes(e)) && inside(e, to))) return false;
    body.position.y = to.y;
    body.interpolatedPosition.set(to.x, to.y, to.z);
    body.velocity.set(body.velocity.x, Math.max(0, body.velocity.y), body.velocity.z);
    return true;
  }
  /** Each bay's guarded pieces that should stand now and are not on yet switch on together, or stay off while anyone
   * is in them. A solid already on stays on: nothing is switched off by contact or by another piece's wait. */
  function settle() {
    if (!pending) return;
    pending = false;
    for (const set of sets) {
      const coming = set.filter((p) => !p.enabled && shows(shown, p.piece));
      if (!coming.length) continue;
      const enable = () => {
        for (const p of coming) {
          p.instance.setEnabled(true);
          p.enabled = true;
          if (p.piece.part === 'copy') {
            const engine = engines.get(p.piece.turn);
            if (engine) engine.root.visible = true;
          }
        }
      };
      const ok = site.grows
        ? clear(coming)
        : standWhenClear(
            coming.flatMap((p) => p.instance.solids),
            enable,
          );
      if (site.grows && ok) enable();
      for (const p of coming) {
        p.held = !ok;
        if (!site.grows && !ok && p.piece.part === 'copy') {
          const engine = engines.get(p.piece.turn);
          if (engine) engine.root.visible = false;
        }
      }
      pending ||= !ok;
    }
  }
  const view = {
    /** Stand the pieces of `stage` (solid with them) and clear the rest; a change snaps. */
    show(stage: number, count: number) {
      if (stage === shown && count === serving && !rising && !restand) return;
      rising = false;
      restand = false;
      shown = stage;
      serving = count;
      occupied = new Set(bayOccupants(site, { serving }).waiting);
      for (const entry of pieces) {
        const { piece, instance, rest, batch, index } = entry;
        // Reset even an unfinished rise; unchanged pieces keep their record colliders.
        instance.root.position.y = rest.elements[13]!;
        const on = shows(stage, piece);
        // A guarded solid switches on through settle, below; off at once (nothing stands on it any more).
        if ((site.grows && !guarded(piece)) || !on) {
          instance.setEnabled(on);
          entry.enabled = on;
          // No longer wanted: no longer waiting.
          if (!on) entry.held = false;
        } else if (!entry.enabled) {
          instance.setEnabled(false);
          pending = true;
        }
        instance.root.visible = on && entry.enabled;
        if (batch) {
          batch.mesh.setMatrixAt(index, instance.root.visible ? rest : matrix.makeScale(0, 0, 0));
          batch.mesh.instanceMatrix.needsUpdate = true;
        }
      }
      for (const { target } of batches.values()) {
        target.mesh.computeBoundingBox();
        target.mesh.computeBoundingSphere();
      }
      for (const [bay, e] of engines) {
        const c = copies.get(bay);
        e.root.visible = !!c && pieces.some((p) => p.piece.turn === bay && p.piece.part === 'copy' && p.enabled);
        if (kit && c?.era && !e.bodies.has(c.era)) {
          const body = kit.engineBody(c.era).root;
          body.position.z = COPY_AT[c.era];
          body.rotation.copy(e.steam.rotation);
          e.root.add(body);
          e.bodies.set(c.era, body);
        }
        for (const [era, body] of e.bodies) body.visible = era === c?.era;
        e.steam.visible = !c?.era;
        for (const m of e.short) m.visible = !c?.long;
        for (const m of e.long) m.visible = !!c?.long;
      }
      settle();
    },
    /** Garage step 4: the copies off the table, each wearing its line's row; a change re-stands the bays. A copy's
     * door opens with it and its solids wait for anyone standing in it (settle). */
    copies(list: readonly BayCopy[]) {
      const key = `${serving}|${list.map((c) => `${c.line}${+c.long}${+c.flatbed}${c.era ?? 'steam'}`).join()}`;
      if (key === copiesKey) return settle();
      copiesKey = key;
      copies = new Map(
        bayOccupants(site, { serving, copies: list.map((c) => c.line) }).copies.map((c) => [
          c.bay,
          list.find((l) => l.line === c.line)!,
        ]),
      );
      restand = true;
      view.show(shown, serving);
    },
    /** A join removes its covered engine and closes its built bay immediately; no roll-out or phantom train. */
    occupy(count: number) {
      if (count !== serving) view.show(shown, count);
    },
    /** Only newly built shells, doors and end walls move. Existing ruins/solids stay until the new stage settles.
     * Prefab batch matrices are visual only: no moving collider lifts a player through the roof. */
    rise(stage: number, progress: number) {
      rising = true;
      const changed = new Set<ReturnType<typeof createPrefabBatch>>();
      for (const { piece, instance, batch, index, rest } of pieces) {
        if (
          piece.part === 'ruin' ||
          piece.part === 'waiting' ||
          piece.part === 'copy' ||
          piece.part === 'flatbed' ||
          !shows(stage, piece) ||
          shows(shown, piece)
        )
          continue;
        const offset = -8 * (1 - progress);
        instance.root.position.y = rest.elements[13]! + offset;
        instance.root.visible = true;
        if (batch) {
          matrix.copy(rest);
          matrix.elements[13]! += offset;
          batch.mesh.setMatrixAt(index, matrix);
          changed.add(batch);
        }
      }
      for (const batch of changed) {
        batch.mesh.instanceMatrix.needsUpdate = true;
        batch.mesh.computeBoundingBox();
        batch.mesh.computeBoundingSphere();
      }
    },
    inspect: () => ({
      stage: shown,
      serving,
      waiting: [...occupied],
      copies: [...copies].map(([bay, c]) => ({ bay, ...c })),
      heldSolids: pieces.filter((p) => p.held).map((p) => p.piece.id),
      standing: pieces.filter((p) => p.instance.root.visible).map((p) => p.piece.id),
    }),
  };
  return view;
}
