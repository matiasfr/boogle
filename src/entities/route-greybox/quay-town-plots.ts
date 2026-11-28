import * as THREE from 'three/webgpu';
import type { Interactable } from '../../player/hands.ts';
import { outerTownBoards } from '../town/outer-town-boards.ts';
import { townGreeting } from '../town/greeting.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { localTownPulls, townHonks } from '../town/signal-state.ts';
import { foghornNote } from '../../render/machine-sfx.ts';
import { net, onRoomReady } from '../../netplay/net.ts';
import { createLimiter } from '../../sim/social.ts';
import { QUAY_HANGOUT as site, quayHangoutAt } from '../../sim/railway-route.ts';
import { chimeCalls } from '../town/signal-timing.ts';
import { createQuayToys } from './quay-town-toys.ts';

const point = (u: number, l: number, y: number) => {
  const p = quayHangoutAt(u, l, y);
  return new THREE.Vector3(p.x, p.y, p.z);
};
const yaw = Math.atan2(site.nx, site.nz);

export function createQuayTownPlots(owner: OwnedView) {
  const boards = outerTownBoards(owner, site, point, 4, 12, ['Harbour Foghorn House', 'Quay Buoy-Alley'], 'quay.plot.');
  const { targets, near } = boards;
  let active = 0,
    lastPull = -Infinity;
  const striker = point(0, 2, 1);
  const calls = chimeCalls(2, 1250);
  const toys = createQuayToys(owner, point, yaw);
  let rang = -Infinity;
  const greet = townGreeting(
    owner,
    64,
    striker,
    () => active === 12,
    () => {
      rang = performance.now();
      foghornNote(striker.x, striker.z, 1, true);
    },
  );
  function ring(from: string) {
    rang = performance.now();
    calls.pull(rang, from);
  }
  const harmony = (from: string, now: number) => {
    if (active === 12 && calls.harmonizes(now, from)) {
      foghornNote(striker.x, striker.z, 2);
    }
  };
  townHonks.add(harmony);
  owner.cleanup(() => townHonks.delete(harmony));
  const limiter = createLimiter(1, 1500);
  onRoomReady((room) => {
    if (owner.alive)
      owner.cleanup(
        room.onMessage((raw, from) => {
          const m = raw as { t?: unknown; id?: unknown } | null;
          if (
            active === 12 &&
            m?.t === 'foghorn' &&
            m.id === 64 &&
            typeof from === 'string' &&
            limiter.allow(from, performance.now())
          )
            ring(from);
        }),
      );
  });
  const pull: Interactable = {
    id: 'quay.foghorn',
    verb: '[Placeholder: Pull foghorn chain]',
    at: striker,
    run: () => {
      const now = performance.now();
      if (active !== 12 || !near(striker) || now - lastPull < 1500) return;
      lastPull = now;
      ring('me');
      for (const hear of localTownPulls) hear(64);
      net.room?.send({ t: 'foghorn', id: 64 });
    },
  };
  const reset: Interactable = {
    id: 'quay.alley.reset',
    verb: '[Placeholder: Reset buoy pins]',
    at: point(1.6, 3.1, 0.9),
    run: toys.reset,
  };
  return {
    targets,
    update(dt: number) {
      greet(performance.now());
      const state = boards.update(dt);
      active = state.active;
      const preview = state.preview;
      if (active === 12 && near(striker)) targets.push(pull);
      if (active === 13 && near(reset.at)) targets.push(reset);
      calls.update(performance.now(), (beat) => foghornNote(striker.x, striker.z, beat));
      toys.update(active, preview ?? 0, performance.now() - rang, dt);
    },
  };
}
