import * as THREE from 'three/webgpu';
import type { Interactable } from '../../player/hands.ts';
import { outerTownBoards } from '../town/outer-town-boards.ts';
import { townGreeting } from '../town/greeting.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { localTownPulls, townHonks } from '../town/signal-state.ts';
import { windChime } from '../../render/machine-sfx.ts';
import { net, onRoomReady } from '../../netplay/net.ts';
import { createLimiter } from '../../sim/social.ts';
import { CANOPY_HANGOUT as site, canopyHangoutAt } from '../../sim/railway-route.ts';
import { chimeCalls } from '../town/signal-timing.ts';
import { createCanopyToys } from './canopy-town-toys.ts';

const point = (u: number, l: number, y: number) => {
  const p = canopyHangoutAt(u, l, y);
  return new THREE.Vector3(p.x, p.y, p.z);
};
const yaw = Math.atan2(site.nx, site.nz);

export function createCanopyTownPlots(owner: OwnedView) {
  const boards = outerTownBoards(
    owner,
    site,
    point,
    3,
    10,
    ['Canopy Bounce Net', 'Treetop Wind Chime'],
    'canopy.plot.',
  );
  const { targets, near } = boards;
  let active = 0,
    lastPull = -Infinity;
  const striker = point(0, 0, 1);
  const calls = chimeCalls();
  const toys = createCanopyToys(owner, point, yaw);
  let rang = -Infinity;
  const greet = townGreeting(
    owner,
    48,
    striker,
    () => active === 11,
    () => {
      rang = performance.now();
      windChime(striker.x, striker.z, 1, true);
    },
  );
  function ring(from: string) {
    rang = performance.now();
    calls.pull(rang, from);
  }
  const harmony = (from: string, now: number) => {
    if (active === 11 && calls.harmonizes(now, from)) {
      windChime(striker.x, striker.z, 0);
      windChime(striker.x, striker.z, 2);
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
            active === 11 &&
            m?.t === 'chime' &&
            m.id === 48 &&
            typeof from === 'string' &&
            limiter.allow(from, performance.now())
          )
            ring(from);
        }),
      );
  });
  const pull: Interactable = {
    id: 'canopy.chime',
    verb: '[Placeholder: Ring wind chime]',
    at: striker,
    run: () => {
      const now = performance.now();
      if (active !== 11 || !near(striker) || now - lastPull < 1500) return;
      lastPull = now;
      ring('me');
      for (const hear of localTownPulls) hear(48);
      net.room?.send({ t: 'chime', id: 48 });
    },
  };
  return {
    targets,
    update(dt: number) {
      greet(performance.now());
      const state = boards.update(dt);
      active = state.active;
      const preview = state.preview;
      if (active === 11 && near(striker)) targets.push(pull);
      calls.update(performance.now(), (beat) => windChime(striker.x, striker.z, beat));
      toys.update(active, preview ?? 0, performance.now() - rang);
    },
  };
}
