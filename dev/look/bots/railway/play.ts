import { makeBot } from '../../bot.ts';
import * as R from '../../rail-read.ts';
import { inspectRailway } from '../../../../src/entities/railway/state.ts';
import { background } from '../../../../src/async.ts';
import { me } from '../../../../src/player/player.ts';
import { input } from '../../../../src/player/input.ts';
import { releaseJump } from '../../../../src/entities/player/state.ts';
import { carry } from '../../../../src/physics/platforms.ts';
import { fallArrival } from '../../../../src/fall/arrival.ts';
import { hookCheck } from './navigation.ts';
import { playOpening } from './opening.ts';
import { playLineTwo } from './quarry.ts';
import { createRailwayRoute, RouteStop } from './session.ts';
import { hookLanding, HOOK_RELOAD_KEY, returnFromTower } from './tower.ts';

let hookReloadStarted = false;
/** Entry for look's existing reload-aware eval loop. Session storage contains observations, never game state. */
export function startHookReload() {
  if (hookReloadStarted) return;
  hookReloadStarted = true;
  background(
    (async () => {
      const saved = JSON.parse(sessionStorage.getItem(HOOK_RELOAD_KEY) ?? 'null') as {
        stage: 'hook';
        pid: string;
      } | null;
      if (!saved) {
        await play();
        return;
      }
      // On a real navigation the eval can re-enter before the player body exists. Wait without the bot's body sampler.
      const deadline = performance.now() + 300000;
      while (
        (!me.body || !inspectRailway()?.ready || fallArrival.active || me.coyote <= 0) &&
        performance.now() < deadline
      )
        await new Promise<void>((resolve) => setTimeout(resolve, 60));
      const bot = makeBot({
        recover: () => {
          throw new Error('Hook reload proof required recovery');
        },
      });
      hookCheck(
        bot,
        await bot.until(
          () => inspectRailway()?.ready && me.body && !fallArrival.active && me.coyote > 0,
          300000,
          'hook reload arrival',
        ),
        'hook reload arrived dry',
      );
      hookCheck(bot, inspectRailway()!.pid === saved.pid, 'hook reload retains player identity');
      await hookLanding(bot, 't2');
      hookCheck(
        bot,
        await bot.until(() => inspectRailway()?.hookShot.owned, 5000, 'hook latch restored'),
        'hook latch restored once ready',
      );
      await returnFromTower(bot, ['t1']);
      sessionStorage.removeItem(HOOK_RELOAD_KEY);
      document.documentElement.dataset.railwayHookReload = 'done';
      bot.finish('hook reload returns to t2 and pulls to t1');
    })().catch((error: unknown) => {
      document.documentElement.dataset.railwayHookReload = 'failed';
      (window as Window & { __placeDone?: boolean }).__placeDone = true;
      throw error;
    }),
    'hook reload proof',
  );
}

/** `solo`: play the solo route even on a two-player page, beside a friend another eval drives (coop-unlock.ts). */
export async function play({ stopBeforeReward = false, solo = false } = {}) {
  const route = createRailwayRoute(solo);
  const { query, coop, botTo, bot, logHashes, offPresence, sampler } = route;
  try {
    const opening = await playOpening(route, stopBeforeReward);
    if (opening) await playLineTwo(route, opening);
  } catch (error) {
    if (error instanceof RouteStop) {
      input.keys.clear();
      releaseJump();
      if (coop) {
        // Let the peer reach the same beat before the witness is written.
        await bot.wait(3000);
        logHashes();
      }
      bot.finish(`segment complete: botTo ${botTo} (${error.message})`);
      return;
    }
    document.documentElement.dataset.railwayProof = 'failed';
    const why = error instanceof Error ? error.message : String(error);
    bot.never(`production line1 stopped: ${why}`);
    // A look waiting on `--until window.__railStop` ends now rather than at its wall; the error this rethrows is a
    // console error, so the capture's health check fails the verdict with it.
    (window as Window & { __railStop?: string }).__railStop ||= `failed: ${why}`;
    console.log(
      `RAILWAY FAILURE ${JSON.stringify({
        ...inspectRailway(),
        rows: R.railRead()?.world().snapshot(),
        player: {
          position: me.body?.position,
          velocity: me.body?.velocity,
          coyote: me.coyote,
          swimming: me.swimming,
          aboard: carry.on?.id ?? null,
        },
      })}`,
    );
    if (query.has('hookDrop')) (window as Window & { __placeDone?: boolean }).__placeDone = true;
    throw error;
  } finally {
    input.keys.delete('KeyW');
    input.keys.delete('ShiftLeft');
    releaseJump();
    if (typeof offPresence === 'function') offPresence();
    clearInterval(sampler);
  }
}
