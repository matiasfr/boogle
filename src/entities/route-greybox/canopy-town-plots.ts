import * as THREE from 'three/webgpu';
import { outerTownBoards } from '../town/outer-town-boards.ts';
import { createPullSignal } from '../town/pull-signal.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { windChime } from '../../render/machine-sfx.ts';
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
  let active = 0;
  const striker = point(0, 0, 1);
  const toys = createCanopyToys(owner, point, yaw);
  const note = (beat: number, soft = false) => windChime(striker.x, striker.z, beat, soft);
  const signal = createPullSignal(owner, {
    slot: 48,
    event: 'chime',
    id: 'canopy.chime',
    verb: '[Placeholder: Ring wind chime]',
    at: striker,
    calls: chimeCalls(),
    built: () => active === 11,
    near: () => near(striker),
    note,
    harmony: () => {
      note(0);
      note(2);
    },
  });
  return {
    targets,
    update(dt: number) {
      const state = boards.update(dt);
      active = state.active;
      const age = signal(targets);
      toys.update(active, state.preview, age);
    },
  };
}
