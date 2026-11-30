// The town you can go into, in the live game (docs/game-design/place/town.md, "The town you can go into"): the house, the
// shop's and museum's plots with their stake boards, and the residents who live in them. Which rooms stand and what's on
// Pip's desk come from the town facts (src/sim/town-facts.ts), read from the shared railway, so everyone sees one town;
// the cutaway, the indoor camera, the barks and what's drawn near you are Local; what the residents told you is Personal
// Local (./memory.ts). The museum's 1:120 table shows the shared railway as it stands (place-retirement T3), and the
// driver's train set in the first bought house its laid track (./model-railway.ts), both from `laidStretches`.
import type { FrameCtx } from '../../loop.ts';
import { conversation } from '../../player/conversation.ts';
import { type Interactable } from '../../player/hands.ts';
import { createOwnedView } from '../../render/owned-view.ts';
import {
  TOWN_FACTS,
  type TownFact,
  newestTownFact,
  townHas,
  townLevel,
  townPopulation,
  type TownRead,
} from '../../sim/town-facts.ts';
import type { PlotRoomId, RoomId } from '../../place/layout.ts';
import { inspectWardrobe, wardrobe } from '../wardrobe/state.ts';
import { inspectRailway, railwayYouGot } from '../railway/state.ts';
import { createTownMemory } from './memory.ts';
import { laidStretches, type TownLook } from './town-read.ts';
import type { TownInspection } from './state.ts';
type Fact = import('./town-lines.ts').Fact;
import { createCurioShelf } from './curio-shelf.ts';
import { createTownBlockout } from './blockout.ts';
import { createTownStreets } from './streets.ts';
import { createCourt } from './court.ts';
import { createTownPlots } from './plots.ts';

/** What every town piece reads of the world. All of it comes from the shared railway or is this tab's own moment. */
export type TownEnv = {
  has(f: TownFact): boolean;
  /** The newest town fact, or the Works' breaker once it is taken (src/entities/town/town-lines.ts, `WORKS_FACTS`). */
  newest(): Fact | null;
  level(): number;
  people(): number;
  /** The machine is awake (the railway's phase is past asleep and waking). */
  awake(): boolean;
  /** The comic score the shop's prices climb with (T5): the railway's `counts.score`. */
  money(): number;
  /** A reward reveal or a conversation is up: nobody talks over it. */
  hush(): boolean;
};
const HUSH_EVERY = 0.25; // s: the reward's state is read from inspectRailway, which walks the railway's scene
const TABLE_EVERY = 0.5; // s: so is what the museum's table shows (trees, the machine, the trains)
/** The great tree's id in the railway's sources (LINE1_GREAT_TREE). */
const GREAT_TREE = 28;

export async function createTownView(read: () => TownLook | null) {
  const owner = createOwnedView();
  owner.root.name = 'town';
  const [roomKit, houseKit, shopKit, sites, lines, residentKit, museumKit, plans, layout, firstHouse, trainSetKit] =
    await Promise.all([
      import('./rooms.ts'),
      import('./house.ts'),
      import('./shop.ts'),
      import('../../place/sites.ts'),
      import('./town-lines.ts'),
      import('./residents.ts'),
      import('./museum.ts'),
      import('../../place/opening-plans.ts'),
      import('../../place/layout.ts'),
      import('./first-house.ts'),
      import('./model-railway.ts'),
    ]);
  let facts: TownRead = { path: false, forge: false, completed: 0, trains: false };
  let score = 0;
  let railway: TownLook | null = null;
  const refresh = () => {
    const r = read();
    railway = r;
    if (!r) return;
    facts = r.facts;
    score = r.score;
  };
  refresh();
  let rewardUp = false,
    hushIn = 0;
  const env: TownEnv = {
    has: (f) => townHas(facts, f),
    newest: () => (railway?.breaker === 2 ? 'breaker' : newestTownFact(facts)),
    level: () => townLevel(facts),
    people: () => townPopulation(facts),
    awake: () => {
      const phase = railway?.phase;
      return !!phase && phase !== 'asleep' && phase !== 'waking';
    },
    money: () => score,
    hush: () => conversation.open || rewardUp,
  };
  // The house and gate cottage stand from the start; Fine Prices and the museum open on the first path (T5, T3). The shop needs this
  // player's wardrobe, which the wardrobe entity starts on the production railway. A bought plot's room (the first
  // house, trade plot 0) goes up from its accepted buy, on the shared clock the plots read (./plots.ts).
  const clothes = wardrobe();
  const plotRooms = Object.entries(layout.PLOT_ROOMS) as [PlotRoomId, (typeof layout.PLOT_ROOMS)[PlotRoomId]][];
  const boughtSince = (id: RoomId) =>
    id in layout.PLOT_ROOMS ? plots.since(layout.PLOT_ROOMS[id as PlotRoomId].plot) : undefined;
  const rooms = roomKit.createRooms(owner, {
    up: (id) =>
      id === 'house' ||
      id === 'gate' ||
      (id === 'museum' && env.has('path')) ||
      (id === 'shop' && !!clothes && env.has('path')) ||
      boughtSince(id) !== undefined,
    since: boughtSince,
  });
  rooms.stakeBoard(rooms.rooms.shop, lines.BOARDS.shopPlot);
  rooms.stakeBoard(rooms.rooms.museum, lines.BOARDS.museumPlot);
  const house = houseKit.createHouse(owner, rooms.rooms.house, env);
  firstHouse.createFirstHouseLamp(rooms.rooms.plot3);
  const memory = createTownMemory();
  const residents = residentKit.createResidents(owner, rooms, env, memory);
  addEventListener('pagehide', memory.flush);
  owner.cleanup(() => {
    removeEventListener('pagehide', memory.flush);
    memory.flush();
  });
  // Free, with joke prices that climb with the score (owner question 4). Button answers through the residents.
  const shop = clothes
    ? shopKit.createShop(
        owner,
        rooms,
        { has: env.has, money: env.money, youGot: railwayYouGot },
        clothes,
        residents.say,
      )
    : null;
  // The museum's table: the opening village and the town's rooms, the track down so far, the trees still up, and what
  // moves, read from the shared railway. Trees and movers come from inspectRailway, so they're sampled at 2 Hz.
  const opening = plans.openingBuildings().map((b) => ({ plan: b.plan, grow: 1 }));
  /** The stretches the museum's table drew last, for the evals. */
  const museumRails: { line: 0 | 1; lo: number; hi: number }[] = [];
  let tableTrees: { x: number; z: number; great: boolean }[] = [],
    movers: { x: number; y: number; z: number; kind: 'machine' | 'train' }[] = [],
    tableIn = 0;
  const sampleTable = () => {
    const r = inspectRailway();
    if (!r) return;
    tableTrees = r.trees.filter((t) => !t.cleared).map((t) => ({ x: t.x, z: t.z, great: t.id === GREAT_TREE }));
    movers = [{ ...r.machine, kind: 'machine' }];
    if (facts.trains)
      for (const t of r.line2View.trains) {
        const c = t.cars.find((c) => c.role === 'engine');
        if (c) movers.push({ x: c.x, y: c.y, z: c.z, kind: 'train' });
      }
  };
  const museum = museumKit.createMuseum(owner, rooms, {
    *buildings() {
      yield* opening;
      // The bought plots' rooms stay off the table, as their closed houses were.
      for (const r of Object.values(rooms.rooms)) {
        if (r.id in layout.PLOT_ROOMS) continue;
        const q = r.site;
        if (q.state !== 'none') yield { plan: q.plan, grow: q.state === 'done' ? 1 : q.t / q.doneAt };
      }
    },
    forgeLit: () => facts.forge,
    trees: () => tableTrees,
    *rails() {
      museumRails.length = 0;
      for (const q of laidStretches(railway)) {
        museumRails.push({ line: q.line, lo: q.lo, hi: q.hi });
        yield { line: layout.LINKS[q.line]!.line, lo: q.lo, hi: q.hi };
      }
    },
    movers: () => movers,
    people: env.people,
  });
  // The driver's train set: the same stretches, and the trains from the same sample.
  const trainSet = trainSetKit.createModelRailway(owner, rooms.rooms.plot3, {
    look: () => railway,
    *trains() {
      for (const v of movers) if (v.kind === 'train') yield v;
    },
  });
  // Your wardrobe, stood up in the village: what you own on it, the rest under dust sheets (C1).
  const shelf = clothes ? await createCurioShelf(owner, clothes) : null;
  // Empty plot outlines and mats, the monument, and the delivered freight at the priced plots.
  createTownBlockout(owner);
  createTownStreets(owner);
  const court = createCourt(owner);
  const plots = createTownPlots(owner, new Map(plotRooms.map(([id, row]) => [row.plot, rooms.rooms[id].site])));
  const siteView = sites.buildSites(owner);
  plots.update(read()?.plots ?? null);
  rooms.snap();
  rooms.warm();
  const targets: Interactable[] = [];
  const appendTargets = (some: Interactable[]) => {
    for (const target of some) targets.push(target);
  };
  const room = (id: keyof typeof rooms.rooms) => ({ up: rooms.rooms[id].up, ready: rooms.rooms[id].ready });
  return {
    root: owner.root,
    release: plots.release,
    plotDone: plots.done,
    /** The residents' Talk and the shop's stands and rail. Joined only when more than one has something in reach. */
    targets(hangoutTargets?: Interactable[]): Interactable[] {
      targets.length = 0;
      appendTargets(residents.targets());
      if (shop) appendTargets(shop.targets());
      appendTargets(plots.targets());
      appendTargets(court.targets());
      if (hangoutTargets) appendTargets(hangoutTargets);
      return targets;
    },
    /** The curio shelf, for K1's crystals (`shelfGroup`, `crystalPeg`). */
    shelf,
    update(ctx: FrameCtx) {
      court.update(ctx.now);
      refresh();
      plots.update(railway?.plots ?? null, ctx.dt);
      if ((hushIn -= ctx.dt) <= 0) {
        hushIn = HUSH_EVERY;
        const reward = inspectRailway()?.reward;
        rewardUp = !!reward && (reward.busy || reward.showing);
      }
      sites.updateSites(ctx.dt);
      rooms.update(ctx.dt);
      if ((rooms.rooms.museum.near.visible || rooms.rooms.plot3.near.visible) && (tableIn -= ctx.dt) <= 0) {
        tableIn = TABLE_EVERY;
        sampleTable();
      }
      museum.update(ctx.dt);
      trainSet.update(ctx.dt);
      house.update();
      shop?.update();
      residents.update(ctx.dt);
      owner.update(ctx);
    },
    /** Just before render: what's drawn near the camera (rooms.ts `cull`). */
    cull() {
      rooms.cull();
      siteView.fitBounds();
      residents.lateUpdate();
    },
    inspect: (): TownInspection => ({
      plots: plots.inspect(),
      facts: TOWN_FACTS.filter((f) => townHas(facts, f)),
      newest: newestTownFact(facts),
      level: townLevel(facts),
      population: townPopulation(facts),
      rooms: {
        house: room('house'),
        shop: room('shop'),
        museum: room('museum'),
        gate: room('gate'),
        plot3: room('plot3'),
        plot1: room('plot1'),
        plot4: room('plot4'),
      },
      indoors: { room: rooms.indoors.room?.id ?? null, inside: rooms.indoors.inside?.id ?? null },
      houseStage: house.stage(),
      museumBits: museum.shown(),
      museumRails: museumRails.map((q) => ({ ...q })),
      trainSet: trainSet.inspect(),
      wardrobe: inspectWardrobe(),
      residents: Object.fromEntries(
        Object.entries(residents.guys).map(([id, g]) => [id, { on: g.on, x: g.x, z: g.z }]),
      ) as TownInspection['residents'],
      bark: residents.barking(),
      memory: structuredClone(residents.seen()),
      shelf: shelf?.inspect() ?? null,
    }),
    dispose: () => owner.dispose(),
  };
}
export type TownView = Awaited<ReturnType<typeof createTownView>>;
