import * as R from '../../rail-read.ts';
import { inspectRailway, type RailwayViewInspection } from '../../../../src/entities/railway/state.ts';
import { me } from '../../../../src/player/player.ts';
import { interactTarget } from '../../../../src/player/hands.ts';
import { CART_PHASE } from '../../../../src/sim/railway-cart.ts';
import { hookCheck, walkQuarryRail, type B4Route } from './navigation.ts';
import { hookTo } from './tower.ts';

// B's pinned Local inspection contract. Optional until that parallel job merges; never invent its observations.
type B4View = {
  sea?: { x: number; y: number; z: number; pulled: boolean };
  seaGateSolid?: boolean;
  farHead?: { x: number; y: number; z: number };
  trestleLamps?: number;
};

/** Real inputs only, shared by the production route and the two accepted-state seeded half-runs. */
export async function seaToFarHead(
  { bot, checkpoint, walkQuarry = (a, b) => walkQuarryRail(bot, a, b), quarryFrom = 10 }: B4Route,
  from: 'sea' | 'q5' = 'sea',
) {
  const read = () => inspectRailway()!;
  const view = () => read().line2View as RailwayViewInspection['line2View'] & B4View;
  const check = (ok: unknown, beat: string) => hookCheck(bot, ok, beat);
  const until = async (fn: () => unknown, beat: string, ms = 600000) => check(await bot.until(fn, ms, beat), beat);
  const walk = async (x: number, z: number, radius = 2.4) =>
    check(await bot.walk(x, z, radius), `B4 walked to ${x.toFixed(1)}, ${z.toFixed(1)} without recovery`);
  check(
    view().sea && typeof view().seaGateSolid === 'boolean' && view().farHead && typeof view().trestleLamps === 'number',
    'B4 Local views missing: line2View.sea, seaGateSolid, farHead, trestleLamps (job B required)',
  );
  check(R.line2Station(3).completion === 1, 'B4 starts with Q4 laid');
  const { LINKS, ORIGIN, lineAt } = await import('../../../../src/place/layout.ts');
  const q5 = view().frames[4]!;
  check(q5, 'Q5 frame exists');
  async function stepOffAtQ5() {
    const off = lineAt(LINKS[1]!.line, 274, { x: 0, z: 0, ux: 0, uz: 1 });
    const x = off.x + ORIGIN.x;
    const side = Math.sign(-off.uz * (q5.x - x) + off.ux * (q5.z - off.z)) || 1;
    check(
      await bot.straight(x - off.uz * side * 4.5, off.z + off.ux * side * 4.5, 0.6, 8000),
      'stepped off the track beside Q5',
    );
  }
  if (from === 'sea') {
    const deck = lineAt(LINKS[1]!.line, quarryFrom, { x: 0, z: 0, ux: 0, uz: 1 });
    await walk(deck.x + ORIGIN.x, deck.z, 1);
    await walkQuarry(quarryFrom, 274);
    // The parked machine blocks the track ahead. Approach the ring from the Q5 apron, within the 24 m reach.
    await stepOffAtQ5();
    await walk(q5.x, q5.z);
    const sea = view().sea!;
    await hookTo(bot, 'sea-jamb');
    await walk(sea.x + 1.2, sea.z, 0.8);
    await until(() => interactTarget()?.id === 'railway-sea-switch', 'jamb offers railway-sea-switch', 5000);
    check(await bot.use(sea.x + 1.2, sea.z, 'pull sea switch', /^Pull$/), 'sea switch offered');
    check(await bot.work(() => R.line2SeaOpen(R.rw()), 5000, 380), 'sea switch accepted');
    await until(() => R.line2SeaOpen(R.rw()) && !view().seaGateSolid, 'sea gate collider removed');
    await checkpoint('sea gate');
    // Step off toward Q5's frame: the gate is solo-safe without a glider.
    const frame = view().frames[4]!;
    check(await bot.straight(frame.x, frame.z, 2.4, 15000), 'dropped from the jamb beside Q5');
  }
  check(R.line2SeaOpen(R.rw()), 'Q5 seed or jamb pull opens the sea gate');
  {
    // Always use the laid track: the general terrain planner can falsely connect the gorge banks.
    const entry = from === 'sea' ? 274 : quarryFrom;
    const start = lineAt(LINKS[1]!.line, entry, { x: 0, z: 0, ux: 0, uz: 1 });
    await walk(start.x + ORIGIN.x, start.z, 1);
    const home = [CART_PHASE.HOME, CART_PHASE.REST, CART_PHASE.LOAD] as number[];
    await until(() => home.includes(R.cart(R.rw()).phase), 'the cart is off the quarry track');
    await walkQuarry(entry, 274);
    await stepOffAtQ5();
  }
  await walk(q5.x, q5.z);
  const job = () => R.line2Station(4);
  const deliver = async () => {
    await walk(q5.x, q5.z);
    await until(
      () => (R.railBack().carry === 0 && R.railBack().rails === 0 && read().pending === 0) || job().start >= 0,
      'Q5 frame unloads automatically',
      30000,
    );
  };
  for (let trip = 0; job().start < 0; trip++) {
    check(trip < 8, 'Q5 funds in bounded depot trips');
    const seen = new Set<number>();
    const waiting = R.rail(R.rw()).depot + R.rail(R.rw()).depotRails === 0;
    // The cart runs on the server's real-time clock while the page's clock races ahead (about 10x in a --long run), and
    // Q5's rack is 469 m down the cart road, so each Q5 trip needs a much longer page-time wait than the default.
    await until(
      () => {
        seen.add(R.cart(R.rw()).phase);
        return R.rail(R.rw()).depot > 0 || R.rail(R.rw()).depotRails > 0 || job().start >= 0;
      },
      'Q5 depot brings a load',
      2400000,
    );
    if (job().start >= 0) break;
    if (waiting) check(seen.has(CART_PHASE.RUN) || seen.has(CART_PHASE.DROP), 'Q5 cart seen bringing the load');
    if (R.rail(R.rw()).depot > 0 && job().stock < 24) {
      const depot = view().depot!;
      const before = job().stock;
      check(await bot.use(depot[0]!, depot[2]!, 'take Q5 depot logs', /^Pick up$/), 'Q5 depot rack offered');
      check(await bot.work(() => R.railBack().carry > 0 || job().stock > before, 5000, 380), 'Q5 depot logs accepted');
      await until(() => read().pending === 0, 'Q5 depot logs settle');
      await deliver(); // Logs first, then the rails row.
    }
    if (R.rail(R.rw()).depotRails > 0 && job().railStock < 24) {
      const shelf = view().shelf!;
      const before = job().railStock;
      check(await bot.use(shelf.x, shelf.z, 'take Q5 shelf rails', /^Take rails$/), 'Q5 rails shelf offered');
      check(
        await bot.work(() => R.railBack().rails > 0 || job().railStock > before, 5000, 380),
        'Q5 shelf rails accepted',
      );
      await until(() => read().pending === 0, 'Q5 shelf rails settle');
    }
    await deliver();
    bot.note(`Q5 trip ${trip + 1} (${job().stock}/24 logs, ${job().railStock}/24 rails)`);
  }
  await until(() => job().start >= 0, 'Q5 funded');
  await checkpoint('Q5 funded');
  await until(() => job().completion === 1, 'Q5 laid once');
  await checkpoint('Q5 laid');
  // Join the finished deck on the rim, behind the machine now parked at Far Head.
  const rim = lineAt(LINKS[1]!.line, 286, { x: 0, z: 0, ux: 0, uz: 1 });
  await walk(rim.x + ORIGIN.x, rim.z, 0.5);
  await walkQuarry(286, 546);
  const end = view().farHead!;
  check(await bot.straight(end.x, end.z, 0.5, 12000), 'walked the final two metres to Far Head');
  await until(() => me.coyote > 0 && !me.swimming, 'Far Head supports the walker', 5000);
  check(Math.hypot(me.body!.position.x - end.x, me.body!.position.z - end.z) < 3, 'Far Head reached along the trestle');
  check(view().trestleLamps! > 0, 'Far Head trestle lamps placed');
  await checkpoint('Far Head');
}
