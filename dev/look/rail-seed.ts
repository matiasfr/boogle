// Accepted railway beats written through the real host's save path before a look opens its room: the same seed doc the
// server's jump-ins write (server/src/seeds/build.ts, from src/sim/railway-seeds.ts), into the look stack's store.
import { pathToFileURL } from 'node:url';
import { createStore } from '../../server/src/store.ts';
import { buildSeedDoc } from '../../server/src/seeds/build.ts';
import type { SeedDoc } from '../../server/src/seeds/build.ts';
import { railwayRoomId } from '../../src/world/railway-namespace.ts';
import { buildSeedWorld, isSeedStage } from '../../src/sim/railway-seeds.ts';
import { act, advance } from '../../src/sim/railway-seed-route.ts';
import { TRADE, PLOT_KIND } from '../../src/sim/railway-trade-layout.ts';
import { SERVER_ID } from '../../src/net/ids.ts';
import { buildRingMidDoc, ringMidStage, seedDoc } from './ring-mid-seed.ts';
import { buildStackDoc, stackStage } from './stack-seed.ts';
import { buildLayDoc, layStage } from './lay-seed.ts';
import {
  inclineGiftSeed,
  pierGiftSeed,
  q6GiftSeed,
  quarryGuestSeed,
  stackGiftSeed,
  yardRecoverySeed,
} from './halt-yard-seed.ts';
import { trainApproach } from './train-approaches.ts';
import { rocks, town } from '../../src/sim/railway-rows.ts';
import { buildTrainApproach } from './train-seed.ts';

export const customRailSeeds: Readonly<Record<string, () => Promise<SeedDoc>>> = {
  'ring-lookout': () => builtHangout(PLOT_KIND.lookout, false),
  'ring-spare-staked': () => builtHangout(PLOT_KIND.lookout, true),
  'ring-bellhouse': () => builtHangout(PLOT_KIND.bell, false),
  'ring-stone-half': () => ringStoneProgress(false),
  'ring-stone-thanks': () => ringStoneProgress(true),
  'gorge-steel-half': () => gorgeSpare('gorge-steel-half'),
  'gorge-spare-staked': () => gorgeSpare('gorge-spare-staked'),
  'gorge-splash-board': () => gorgeSpare('gorge-splash-board'),
  'q6-gift-queued': () => q6GiftSeed('queued'),
  'q6-gift-aboard': () => q6GiftSeed('aboard'),
  'q6-gift-landed': () => q6GiftSeed('landed'),
  'q3-yard-recovery': yardRecoverySeed,
  'stack-gift': stackGiftSeed,
  'incline-gift': inclineGiftSeed,
  'pier-gift': () => pierGiftSeed(0),
  'quarry-pier-gift': () => pierGiftSeed(2),
  'quarry-guest': () => quarryGuestSeed(false),
  'quarry-stone': () => quarryGuestSeed(true),
  'camp-guest': async () => (await import('./halt-yard-seed.ts')).campGuestSeed(),
};

export async function buildRailSeedDoc(stage: string): Promise<SeedDoc> {
  const custom = Object.hasOwn(customRailSeeds, stage) ? customRailSeeds[stage] : undefined;
  if (custom) return custom();
  const lay = layStage(stage);
  if (lay !== null) return buildLayDoc(lay);
  const stack = stackStage(stage);
  if (stack !== null) return buildStackDoc(stack);
  const mid = ringMidStage(stage);
  if (mid !== null) return buildRingMidDoc(Number(mid));
  const approach = trainApproach(stage);
  if (approach) return buildTrainApproach(approach);
  if (isSeedStage(stage)) return buildSeedDoc(stage);
  throw new Error(`Unknown railway seed: ${stage}`);
}

/** `maxRooms`: the store's room cap for this write; a data dir that already holds many rooms (the net suite's) needs more. */
export async function writeRailSeed(dataDir: string, room: string, stage: string, maxRooms = 2) {
  const doc = await buildRailSeedDoc(stage);
  const store = createStore({ dataDir, maxRooms });
  await store.init();
  const result = await store.write(railwayRoomId(room), {
    ...doc,
    writerId: SERVER_ID,
    updatedAt: new Date().toISOString(),
  });
  if (result.status !== 200) throw new Error(`rail seed ${stage}: the store refused it (${result.status})`);
}

function gorgeSpare(stage: string) {
  const seed = buildSeedWorld('gorge-reached');
  if (act(seed, 'a', 'rail.buy', { id: 32, kind: PLOT_KIND.echo }) !== 1) throw new Error('Gorge first purchase');
  const want = stage === 'gorge-steel-half' ? 8 : 16,
    deadline = seed.t + 12000;
  while (town(seed.w, 2).steel < want && seed.t < deadline) advance(seed, 1);
  if (town(seed.w, 2).steel !== want) throw new Error('Gorge steel never landed');
  if (stage === 'gorge-splash-board') {
    if (!act(seed, 'a', 'rail.buy', { id: 33, kind: PLOT_KIND.diving })) throw new Error('Gorge spare purchase');
    advance(seed, TRADE.buildTicks);
  }
  return seedDoc(seed);
}

function ringStoneProgress(withGift: boolean) {
  const seed = buildSeedWorld('ring-joined');
  if (withGift) {
    const rock = rocks(seed.w).find((r) => r.left >= 2)!;
    const mined = act(seed, 'a', 'rail.mine', { id: rock.slot });
    if (mined !== 2 || act(seed, 'a', 'rail.haltPut', { yard: 2, kind: 1 }) !== mined)
      throw new Error('Quarry gift was not queued');
  }
  const until = seed.t + 12000;
  while (town(seed.w, 1).stone < (withGift ? 16 : 8) && seed.t < until) advance(seed, 1);
  if (town(seed.w, 1).stone !== (withGift ? 16 : 8) || town(seed.w, 1).giftStone !== (withGift ? 2 : 0))
    throw new Error('Expected Ring stone and gift did not arrive');
  return seedDoc(seed, withGift ? 'Moss' : undefined);
}

function builtHangout(kind: number, stake: boolean) {
  const seed = buildSeedWorld('ring-joined');
  if (act(seed, 'a', 'rail.buy', { id: 16, kind }) !== 1) throw new Error('Ring plot was not purchased');
  advance(seed, TRADE.buildTicks);
  if (stake) {
    const until = seed.t + 20000;
    while (town(seed.w, 1).stone < 16 && seed.t < until) advance(seed, 10);
    if (town(seed.w, 1).stone < 16) throw new Error('Outward freight never staked Ring plot 2');
  }
  return seedDoc(seed);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const stage = args[0],
    dataDir = args[args.indexOf('--data-dir') + 1],
    room = args[args.indexOf('--room') + 1];
  if (!stage || !args.includes('--data-dir') || !dataDir || !args.includes('--room') || !room)
    throw new Error('Use rail-seed.ts <stage> --data-dir <dir> --room <name>');
  await writeRailSeed(dataDir, room, stage);
}
