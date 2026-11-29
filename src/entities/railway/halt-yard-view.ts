// The halt yards' bays at the Camp, the Quarry and Far Head (docs/plans/halt-yard.md, step 2): a low timber bay
// beside the foot of each halt's back ramp, with a log cradle, a rails shelf and a stone bin. It stands, solid where it
// looks solid, once its yard opens (`haltYardOpen`): it drops in with the halt kit's drop-set when it opens near you,
// and is simply there when you load a world where it is open. Each bin offers Pick up or Leave it here (owner
// question 2) and sends the real yard ops. Bins follow the shared stock, with Local flights over accepted effects.
import * as THREE from 'three/webgpu';
import { addPingHint } from '../../player/ping-hints.ts';
import type { RailwayAdapter } from '../../adapters/railway-session.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { me } from '../../player/player.ts';
import { NO_TARGETS, type Interactable } from '../../player/hands.ts';
import { PLAYER_R } from '../../constants.ts';
import { thump } from '../../render/machine-sfx.ts';
import { instantiate } from '../../prefab/instantiate.ts';
import { HALT_YARDS, HALT_YARD_REACH, type HaltYardId } from '../../sim/railway-yard-layout.ts';
import { haltYardOpen, haltYardStock } from '../../sim/railway-queries-yard.ts';
import { balanceOf, railAccount, roomOf, LOGS, STONE } from '../../sim/railway-queries.ts';
import { LINE2_FORGE, LINE2_STATIONS, RAILS } from '../../sim/railway-line2-layout.ts';
import { forge } from '../../sim/railway-rows.ts';
import {
  bayBin,
  bayKey,
  haltYardBay,
  yardShelf,
  yardPointer,
  type BayBox,
  type BayHand,
} from '../../content/prefabs/halts.ts';
import { inReach } from './tools.ts';
import { yardStock, stockKit } from './halt-yard-stock.ts';
import { outOf } from '../../place/sites.ts';
import { binPut, campRackRows } from './halt-yard-prompt.ts';
import { yardFlights, type YardSources, type Bin } from './halt-yard-flights.ts';
import { createPennant } from './works-signal.ts';
import {
  CAMP_YARD,
  campOffer,
  giftRides,
  QUARRY_YARD,
  quarryOffer,
  quarryStoneOffer,
  railGiftRides,
} from '../../sim/railway-queries-gift.ts';
import { yardRecoveries } from './halt-yard-recovery.ts';

type Box = import('../../render/boxes.ts').Box;
type Kind = 0 | 1 | 2;
/** Each drawn yard's row in `HALTS` (src/place/layout.ts). */
const HALT_ROW: Partial<Record<HaltYardId, number>> = { camp: 1, quarry: 3, farhead: 4 };
const KINDS = [LOGS, STONE, RAILS] as Kind[];
// A full kind refuses only that kind: the words a pile and the rack already use (./sources.ts). Draft UI copy.
const KIND_FULL = ['Logs full', 'Stone full', 'Rails full'];
const NOUN = ['logs', 'stone', 'rails'];
/** m: a resting contact is not an overlap (src/place/site-clearance.ts). */
const CONTACT = 0.02;
/** m: a bin's prompt stands this far inside the server's reach of the bay's centre, for the press's travel. */
const REACH_SLACK = 0.3;
/** m: a yard that opens nearer than this drops in; farther off it is simply there when you come. */
const SEEN = 80;

export async function createHaltYards(adapter: RailwayAdapter, owner: OwnedView, sources: YardSources) {
  const [{ H }, { box, place }, { dropSet, dustRing }, { haltFrame }, { siteExit }, kit] = await Promise.all([
    import('../../place/terrain.ts'),
    import('../../render/boxes.ts'),
    import('../../place/pieces.ts'),
    import('../../prefab/halt-deck.ts'),
    import('../../place/site-clearance.ts'),
    stockKit(owner),
  ]);
  const boxes: Box[] = [];
  const bays = HALT_YARDS.flatMap((spec, k) => {
    const row = HALT_ROW[spec.id];
    if (row === undefined) return [];
    const x = spec.x / 100,
      z = spec.z / 100,
      y = H(x, z);
    // The bay's +x faces the platform (its open side) and +z runs along the line (the halt's heading, or against it).
    const frame = haltFrame(row, false),
      c = frame.c;
    const facing = (c.x - x) * Math.cos(frame.yaw) - (c.z - z) * Math.sin(frame.yaw) >= 0;
    const yaw = frame.yaw + (facing ? 0 : Math.PI);
    const cos = Math.cos(yaw),
      sin = Math.sin(yaw),
      along = { x: sin, z: cos };
    // The cradle at the end nearer the back ramp, which leaves the platform's middle.
    const hand: BayHand = (c.x - x) * along.x + (c.z - z) * along.z >= 0 ? 1 : -1;
    // The table is in centimetres; the view works in metres.
    const parts = haltYardBay(hand).map(
      ([lx, ly, lz, w, h, d, colour]) => [lx / 100, ly / 100, lz / 100, w / 100, h / 100, d / 100, colour] as const,
    );
    const hulls = parts.map(([dx, dy, dz, w, h, d]) => ({ dx, dy, dz, hx: w / 2, hy: h / 2, hz: d / 2 }));
    const k0 = boxes.length;
    for (const [lx, ly, lz, w, h, d, colour] of parts) {
      const b = box(x, z, place(lx, ly - h / 2, lz, w, h, d, yaw), colour);
      b.y = y;
      boxes.push(b);
    }
    const key = bayKey(hand);
    const solid = instantiate(
      key,
      { id: `halt-yard-${spec.id}`, prefab: key, pos: [x, y, z], rot: [yaw, 0, 0] },
      { owner },
    );
    solid.setEnabled(false);
    return [
      {
        k,
        x,
        y,
        z,
        yaw,
        k0,
        k1: boxes.length,
        solid,
        hulls,
        // The footprint is the floor's, the table's first box.
        foot: { x, z, c: cos, s: sin, hw: hulls[0]!.hx, hd: hulls[0]!.hz },
        at: KINDS.map((kind) => {
          const s = bayBin(hand, kind) / 100;
          return new THREE.Vector3(x + along.x * s, y + 1.1, z + along.z * s);
        }),
        shown: false,
      },
    ];
  });
  type Bay = (typeof bays)[number];
  const village = HALT_YARDS[0]!;
  const pennant = createPennant(owner);
  pennant.scale.setScalar(0.48);
  pennant.position.copy(sources.villageBins[LOGS]!);
  pennant.position.x -= 0.65;
  pennant.visible = false;
  function yardPennant(k: number, kind = LOGS) {
    const flag = createPennant(owner);
    flag.scale.copy(pennant.scale);
    flag.position.copy(bays.find((bay) => bay.k === k)!.at[kind]!);
    flag.position.x -= 0.65;
    flag.visible = false;
    return flag;
  }
  const quarryPennant = yardPennant(QUARRY_YARD);
  const stonePennant = yardPennant(QUARRY_YARD, STONE);
  const campPennant = yardPennant(CAMP_YARD);
  const camp = bays.find((bay) => bay.k === CAMP_YARD)!;
  // On the bay's back rail, facing the open side.
  const rackFace = instantiate(
    'railway.works-face',
    {
      id: 'camp-rack-queue',
      prefab: 'railway.works-face',
      pos: [camp.x - 0.85 * Math.cos(camp.yaw), camp.y + 1.2, camp.z + 0.85 * Math.sin(camp.yaw)],
      rot: [camp.yaw + Math.PI / 2, 0, 0],
      labels: { sign: 'queue' },
    },
    { owner, texts: { queue: [''] } },
  );
  rackFace.setEnabled(false);
  let rackCaption = '';
  const railBase = sources.villageBins[RAILS]!;
  // Use the same short bearers and legs as the out-halt shelf.
  const shelfStart = boxes.length;
  function accessory(
    key: 'railway.yard-pointer' | 'railway.yard-shelf',
    id: string,
    parts: BayBox[],
    x: number,
    y: number,
    z: number,
    yaw: number,
  ) {
    const start = boxes.length;
    for (const [lx, ly, lz, w, h, d, color] of parts) {
      const b = box(x, z, place(lx / 100, (ly - h / 2) / 100, lz / 100, w / 100, h / 100, d / 100, yaw), color);
      b.y = y;
      boxes.push(b);
    }
    const solid = instantiate(key, { id, prefab: key, pos: [x, y, z], rot: [yaw, 0, 0] }, { owner });
    return { start, end: boxes.length, solid };
  }
  accessory('railway.yard-shelf', 'village-yard-shelf', yardShelf, railBase.x, railBase.y - 0.47, railBase.z, 0);
  // The workshop wall hides the rack at the old forge frame. Place the arm at the outside corner.
  const finger = (id: string, yard: number, x: number, z: number) => {
    const dest = HALT_YARDS[yard]!;
    const yaw = Math.atan2(dest.x / 100 - x, dest.z / 100 - z);
    const piece = accessory('railway.yard-pointer', id, yardPointer, x, H(x, z), z, yaw);
    if (yard === 0) {
      const towardForge = Math.atan2(LINE2_FORGE.x / 100 - x, LINE2_FORGE.z / 100 - z);
      const board = box(x, z, place(0, 1.28, 0.57, 0.16, 0.32, 1.4, towardForge), '#b98a52');
      board.y = H(x, z);
      boxes.push(board);
      piece.end = boxes.length;
    }
    piece.solid.setEnabled(false);
    return { ...piece, yard, shown: false };
  };
  const q5 = LINE2_STATIONS[4]!;
  const pointers = [
    finger('forge-yard-pointer', 0, 919, -10),
    finger('q5-yard-pointer', 3, q5.x / 100 + 3.8, q5.z / 100 - 4),
  ];
  const bins: Bin[][] = [
    sources.villageBins,
    ...bays.map((b) => b.at.map((p, kind) => p.clone().setY(b.y + [0.26, 0.12, 0.47][kind]!))),
  ].map((base, yard) =>
    KINDS.map((kind) => {
      const yaw = (bays.find((b) => b.k === yard)?.yaw ?? 0) + (kind === RAILS ? Math.PI / 2 : 0);
      return {
        stock: yardStock(owner, base[kind]!, yaw, kind, kit),
        flights: [],
      };
    }),
  );
  yardFlights(adapter, owner, bins, sources);
  const recover = yardRecoveries(adapter, owner, bins);
  let landed = 0;
  const set = dropSet(
    boxes,
    (k) => {
      const b = boxes[k]!;
      if (landed++ % 3 === 0) thump(b.x, b.z);
      if (landed % 4 === 0) dustRing(b.x, b.y + 0.2, b.z, 4, 1.4, 0.2);
    },
    owner,
  );
  boxes.forEach((_, k) => set.snap(k, k >= shelfStart && k < pointers[0]!.start));

  /** Before the solids come in, a player standing in them is moved clear by the shared clearance; one resting against
   * them or on the ground they touch stays put. */
  function standUp(bay: Bay, on: boolean) {
    const b = me.body;
    if (on && b) {
      const exit = siteExit(b.position, bay.foot, bay.y, bay.hulls, outOf, undefined, CONTACT);
      if (exit) {
        const top = H(exit.x, exit.z) + PLAYER_R + 0.2;
        b.position.set(exit.x, top, exit.z);
        b.interpolatedPosition.set(exit.x, top, exit.z);
        b.velocity.set(0, 0, 0);
      }
    }
    bay.solid.setEnabled(on);
  }
  // The first state seen is the world as you came to it: what is open there stands built, with no show.
  let seen = false;
  let publication: ReturnType<typeof adapter.read.world> | undefined;
  owner.animate(({ dt }) => {
    set.update(dt);
    if (!adapter.read.ready()) return;
    const w = adapter.read.world(),
      p = me.body?.position;
    if (publication !== w) {
      publication = w;
      pennant.visible = giftRides(w) || railGiftRides(w);
      quarryPennant.visible = quarryOffer(w) > 0;
      stonePennant.visible = quarryStoneOffer(w) > 0;
      campPennant.visible = campOffer(w) > 0;
      const rows = campRackRows(w);
      const caption = rows[1] ?? '';
      if (caption !== rackCaption) {
        rackCaption = caption;
        rackFace.setEnabled(!!caption);
        if (caption) rackFace.relabel('sign', rows);
      }
    }
    if (rackCaption) {
      // Keep the queued caption above a friend's face in a narrow giving view.
      const scale = THREE.MathUtils.clamp(innerWidth / innerHeight, 0.5, 1);
      rackFace.root.scale.setScalar(scale);
      rackFace.root.position.y = camp.y + 1.2 + (1 - scale) * 1.25;
    }
    recover(w);
    for (const pointer of pointers) {
      const shown = pointer.yard === 0 ? forge(w).used >= LINE2_FORGE.logs : haltYardOpen(w, pointer.yard);
      if (shown === pointer.shown) continue;
      pointer.shown = shown;
      for (let k = pointer.start; k < pointer.end; k++) set.snap(k, shown);
      pointer.solid.setEnabled(shown);
    }
    for (const bay of bays) {
      const open = haltYardOpen(w, bay.k);
      if (open === bay.shown) continue;
      bay.shown = open;
      const show = seen && open && !!p && Math.hypot(p.x - bay.x, p.z - bay.z) < SEEN;
      for (let k = bay.k0; k < bay.k1; k++)
        if (show) set.drop(k, 3.2, (k - bay.k0) * 0.05);
        else set.snap(k, open);
      standUp(bay, open);
    }
    bins.forEach((row, yard) =>
      row.forEach((bin, kind) => {
        let incoming = 0;
        for (let i = bin.flights.length - 1; i >= 0; i--) {
          const f = bin.flights[i]!;
          if (!f.active()) bin.flights.splice(i, 1);
          else if (f.incoming) incoming++;
        }
        bin.stock.draw(Math.max(0, haltYardStock(w, yard, kind) - incoming));
      }),
    );
    seen = true;
  }, 0);

  /** One target a bin (owner question 2): Pick up when it has stock, you carry none of its kind and have room for it;
   * otherwise offer only the material carried for this bin. A closed
   * yard has no bay, so it offers nothing. */
  const villageBay = {
    k: 0,
    x: village.x / 100,
    z: village.z / 100,
    shown: true,
    at: sources.villageBins.map((p) => p.clone().setY(railBase.y + 0.5)),
  };
  const promptBays = [villageBay, ...bays];
  owner.cleanup(
    addPingHint((aim) => {
      if (!adapter.read.ready()) return;
      const w = adapter.read.world();
      const nearest = new THREE.Vector3();
      for (const bay of promptBays) {
        const at = bay.at[RAILS]!;
        if (
          bay.shown &&
          haltYardStock(w, bay.k, RAILS) > 0 &&
          aim.closestPointToPoint(at, true, nearest).distanceToSquared(at) <= 9
        )
          return { k: 'rails', at };
      }
    }),
  );
  function targets(): Interactable[] {
    if (!adapter.read.ready() || !me.body) return NO_TARGETS;
    const p = me.body.interpolatedPosition;
    const reach = HALT_YARD_REACH / 100 - REACH_SLACK;
    let out: Interactable[] | null = null;
    let w: ReturnType<typeof adapter.read.world> | null = null;
    let account: ReturnType<typeof railAccount> = undefined;
    let mine: [number, number, number] | null = null;
    for (const bay of promptBays) {
      if (!bay.shown || Math.hypot(p.x - bay.x, p.z - bay.z) > reach) continue;
      if (bins[bay.k]!.some((bin) => bin.flights.some((f) => f.active()))) continue;
      if (!w) {
        w = adapter.read.world();
        account = railAccount(w, adapter.read.pid);
        mine = [
          account ? balanceOf(account, LOGS) : 0,
          account ? balanceOf(account, STONE) : 0,
          account ? balanceOf(account, RAILS) : 0,
        ];
      }
      for (const kind of KINDS) {
        const at = bay.at[kind]!;
        if (!inReach(at)) continue;
        const stock = haltYardStock(w, bay.k, kind);
        const rack = bay.k === 0 && kind !== RAILS;
        if (rack && Math.hypot(p.x - bay.x, p.z - bay.z) > 2.8) continue;
        const id = rack
          ? kind === LOGS
            ? 'railway-recovery-rack'
            : 'railway-recovery-stone'
          : `halt-yard-${bay.k}-${kind}`;
        // A pickup names the stock in the bin; a deposit names the material coming off the back.
        const note = `${stock} ${NOUN[kind]}`;
        let target: Interactable;
        if (stock > 0 && mine![kind] === 0 && account && roomOf(w, account, kind) > 0)
          target = {
            id,
            at,
            note,
            verb: 'Pick up',
            run: () => void (rack ? adapter.rackTake(kind) : adapter.haltTake(bay.k, kind)),
          };
        else if (mine![kind] > 0) {
          const gift =
            (bay.k === QUARRY_YARD && kind === LOGS && quarryOffer(w) > 0) ||
            (bay.k === CAMP_YARD && kind === LOGS && campOffer(w) > 0) ||
            (bay.k === 0 && (kind === RAILS ? railGiftRides(w) : giftRides(w, kind === STONE)));
          target = { id, at, ...binPut(adapter, bay.k, kind, mine!, gift) };
          if (bay.k === QUARRY_YARD && kind === STONE && quarryStoneOffer(w) > 0)
            target.verb = '[Placeholder: Give stone to Ring Island]';
        } else if (stock > 0) target = { id, at, note, verb: 'Pick up', blocked: KIND_FULL[kind]! };
        else continue;
        (out ??= []).push(target);
      }
    }
    return out ?? NO_TARGETS;
  }

  return {
    targets,
    logBin: (yard: number) => bins[yard]![LOGS]!.stock.point(0),
    inspect: () => ({ haltYards: bays.map((b) => ({ k: b.k, shown: b.shown, solid: b.solid.bodies.length })) }),
  };
}
