import type { Bot } from '../../bot.ts';
import { inspectRailway } from '../../../../src/entities/railway/state.ts';
import { me } from '../../../../src/player/player.ts';
import { pressJump, releaseJump } from '../../../../src/entities/player/state.ts';
import { PLAYER_R } from '../../../../src/constants.ts';
import { ISLAND_C, axisPoint } from '../../../../src/place/home-station.ts';
import { toWorld } from '../../../../src/place/layout.ts';
import { CART_PHASE } from '../../../../src/sim/railway-cart.ts';

/** Home's apron, off the buffers between the roads (where the forge rack stood until 17 November): the station's hub
 * for legs that pass through Home. The rack now stands across road 2, a pointless detour. */
export const HOME_APRON = (() => {
  const p = axisPoint(-3.9, ISLAND_C);
  return { x: toWorld(p.x), z: p.z };
})();

export function hookCheck(bot: Bot, ok: unknown, label: string) {
  bot.check(label, ok);
  if (!ok) throw new Error(label);
}

export type B4Route = {
  bot: Bot;
  checkpoint: (name: string) => Promise<void>;
  walkQuarry?: (from: number, to: number) => Promise<void>;
  quarryFrom?: number;
};

/** Wait on the apron while the depot cart returns through the point where the walker enters the track. */
export async function crossToQuarry(bot: Bot, waitMs: number) {
  const { LINKS, ORIGIN, lineAt } = await import('../../../../src/place/layout.ts');
  const start = lineAt(LINKS[1]!.line, 10, { x: 0, z: 0, ux: 0, uz: 1 });
  const x = start.x + ORIGIN.x;
  hookCheck(bot, await bot.walk(HOME_APRON.x, HOME_APRON.z, 1), 'reached the apron beside the quarry track');
  const clear = () => {
    const { cart } = inspectRailway()!.line2View;
    return (cart.phase === CART_PHASE.REST || cart.phase === CART_PHASE.LOAD || cart.phase === CART_PHASE.HOME) &&
      Math.hypot(cart.x - x, cart.z - start.z) > 20;
  };
  hookCheck(bot, await bot.until(clear, waitMs), 'the returning cart has cleared the quarry track entrance');
  hookCheck(bot, await bot.walk(x, start.z, 1), 'reached the clear quarry track entrance');
  await walkQuarryRail(bot, 10, 112);
}

export async function walkQuarryRail(bot: Bot, from: number, to: number) {
  if (from === to) return;
  const { LINKS, ORIGIN, lineAt, railY } = await import('../../../../src/place/layout.ts');
  const { besideLine } = await import('../../../../src/entities/railway/rail-kit.ts');
  const direction = Math.sign(to - from);
  if (from === 546 && direction < 0) {
    for (const [along, side] of [
      [546, 4.5],
      [540, 4.5],
      [535, 4.5],
      [532, 0],
    ] as const) {
      const p = besideLine(LINKS[1]!.line, along, side);
      hookCheck(bot, await bot.straight(p.x, p.z, 0.5, 12000), 'walked home around the Far Head machine');
      hookCheck(bot, await bot.until(() => me.coyote > 0 && !me.swimming, 5000), 'home bypass stays supported');
    }
    return walkQuarryRail(bot, 532, to);
  }
  for (let s = from; direction * (to - s) >= 0; s += direction * 3) {
    if (from === 286 && s >= 535) {
      // On Far Head's broad ground, round the solid parked machine rather than walking into its rear.
      for (const [along, side] of [
        [535, 4.5],
        [540, 4.5],
        [546, 4.5],
        [546, 0],
      ] as const) {
        const p = besideLine(LINKS[1]!.line, along, side);
        hookCheck(bot, await bot.straight(p.x, p.z, 0.5, 12000), 'walked around the Far Head machine');
        hookCheck(bot, await bot.until(() => me.coyote > 0 && !me.swimming, 5000), 'Far Head bypass stays supported');
      }
      return;
    }
    // Q6's parked machine occupies the last centre metres. Hop its low passenger deck with ordinary Jump.
    const pierMachine = from === 546 && direction > 0 && s >= 735;
    const point = lineAt(LINKS[1]!.line, s, { x: 0, z: 0, ux: 0, uz: 1 });
    if (pierMachine) pressJump();
    try {
      hookCheck(
        bot,
        await bot.straight(point.x + ORIGIN.x, point.z, 0.5, 12000),
        `walked quarry rail at ${s.toFixed(0)} m`,
      );
    } finally {
      if (pierMachine) releaseJump();
    }
    hookCheck(
      bot,
      await bot.until(() => me.coyote > 0 && !me.swimming, 5000, 'quarry track supports the walker'),
      'quarry track supports the walker',
    );
    if (from === 286 && direction > 0) {
      for (const [seam, side] of [
        [351, 0],
        [351, 1],
        [416, -1],
        [481, -1],
      ] as const) {
        if (seam < s || seam >= s + 3) continue;
        let lowest = Infinity;
        for (let along = seam - 2; along <= seam + 2; along += 0.5) {
          const p = besideLine(LINKS[1]!.line, along, side);
          hookCheck(bot, await bot.straight(p.x, p.z, 0.15, 6000), `walked seam ${seam} side ${side}`);
          await bot.wait(60);
          lowest = Math.min(lowest, me.body!.position.y - PLAYER_R - railY(LINKS[1]!.line, along));
          hookCheck(bot, !me.swimming && lowest > -0.25, `seam ${seam} side ${side} has no fall-through`);
        }
        bot.note(`trestle seam ${seam} side ${side}: no fall-through, lowest ${lowest.toFixed(3)} m`);
      }
    }
  }
}

/** The station boxes waiting for this player (Q2-Q6): the route walks round them, so their cards never interrupt a
 * walk at an awkward spot. A player opens one by walking into it; the route's job is the railway. */
export const waitingBoxes = () =>
  (inspectRailway()?.reward.stationBoxes.boxes ?? []).filter((b) => b.visible).map((b) => ({ x: b.x, z: b.z, r: 1.4 }));
