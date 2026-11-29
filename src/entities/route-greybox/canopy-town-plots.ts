import { PLOT_NAMES } from '../../place/railway-names.ts';
import { PLOT_KIND } from '../../sim/railway-trade-layout.ts';
import * as THREE from 'three/webgpu';
import { outerTownBoards } from '../town/outer-town-boards.ts';
import { createPullSignal } from '../town/pull-signal.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { windChime } from '../../render/machine-sfx.ts';
import { CANOPY_HANGOUT as site, canopyHangoutAt } from '../../sim/railway-route.ts';
import { chimeCalls } from '../town/signal-timing.ts';
import { createCanopyToys } from './canopy-town-toys.ts';
import { canopyTeeterLog } from './canopy-teeter-log.ts';
import type { Interactable } from '../../player/hands.ts';

const canopyPoint = (u: number, l: number, y: number) => {
  const p = canopyHangoutAt(u, l, y);
  return new THREE.Vector3(p.x, p.y, p.z);
};
const yaw = Math.atan2(site.nx, site.nz);

export function createCanopyTownPlots(owner: OwnedView) {
  const plots = [canopyPlot(owner, false), canopyPlot(owner, true)];
  const targets: Interactable[] = [];
  return {
    targets,
    update(dt: number) {
      targets.length = 0;
      for (const plot of plots) {
        plot.update(dt);
        targets.push(...plot.targets);
      }
    },
  };
}

function canopyPlot(owner: OwnedView, second: boolean) {
  const point = (u: number, l: number, y: number) => canopyPoint(u + (second ? 10 : 0), l - (second ? 11 : 0), y);
  const names = [PLOT_NAMES[PLOT_KIND.net]!, PLOT_NAMES[PLOT_KIND.chime]!];
  if (second) names.push(PLOT_NAMES[PLOT_KIND.seesaw]!);
  const boards = outerTownBoards(owner, site, point, 3, 10, names, second ? 'canopy.plot.49.' : 'canopy.plot.', {
    second,
  });
  const { targets, near } = boards;
  let active = 0;
  const striker = point(0, 0, 1);
  const toys = createCanopyToys(owner, point, yaw, second);
  const log = second ? canopyTeeterLog(owner, point(0, 4.7, 0), yaw) : undefined;
  const note = (beat: number, soft = false) => windChime(striker.x, striker.z, beat, soft);
  const signal = createPullSignal(owner, {
    slot: second ? 49 : 48,
    event: 'chime',
    id: second ? 'canopy.chime.49' : 'canopy.chime',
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
      log?.(active, state.preview, dt, targets);
    },
  };
}
