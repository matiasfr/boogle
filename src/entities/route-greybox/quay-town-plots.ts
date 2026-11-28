import * as THREE from 'three/webgpu';
import type { Interactable } from '../../player/hands.ts';
import { outerTownBoards } from '../town/outer-town-boards.ts';
import { createPullSignal } from '../town/pull-signal.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { foghornNote } from '../../render/machine-sfx.ts';
import { QUAY_HANGOUT as site, quayHangoutAt } from '../../sim/railway-route.ts';
import { chimeCalls } from '../town/signal-timing.ts';
import { createQuayToys } from './quay-town-toys.ts';
import { quayAlley } from './quay-alley-sync.ts';

const point = (u: number, l: number, y: number) => {
  const p = quayHangoutAt(u, l, y);
  return new THREE.Vector3(p.x, p.y, p.z);
};
const yaw = Math.atan2(site.nx, site.nz);

export function createQuayTownPlots(owner: OwnedView) {
  const boards = outerTownBoards(owner, site, point, 4, 12, ['Harbour Foghorn House', 'Quay Buoy-Alley'], 'quay.plot.');
  const { targets, near } = boards;
  let active = 0;
  const striker = point(0, 2, 1);
  const toys = createQuayToys(owner, point, yaw, quayAlley);
  owner.cleanup(() => quayAlley.enable(false));
  const note = (beat: number, soft = false) => foghornNote(striker.x, striker.z, beat, soft);
  const signal = createPullSignal(owner, {
    slot: 64,
    event: 'foghorn',
    id: 'quay.foghorn',
    verb: '[Placeholder: Pull foghorn chain]',
    at: striker,
    calls: chimeCalls(2, 1250),
    built: () => active === 12,
    near: () => near(striker),
    note,
    harmony: () => {
      note(2);
    },
    flash: toys.flash,
  });
  const reset: Interactable = {
    id: 'quay.alley.reset',
    verb: '[Placeholder: Reset buoy pins]',
    at: point(1.6, 3.1, 0.9),
    run: quayAlley.reset,
  };
  return {
    targets,
    update(dt: number) {
      const state = boards.update(dt);
      active = state.active;
      quayAlley.enable(active === 13);
      const age = signal(targets);
      if (active === 13 && near(reset.at)) targets.push(reset);
      toys.update(active, state.preview, age, dt);
    },
  };
}
