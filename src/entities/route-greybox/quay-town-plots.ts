import { PLOT_NAMES } from '../../place/railway-names.ts';
import { PLOT_KIND } from '../../sim/railway-trade-layout.ts';
import * as THREE from 'three/webgpu';
import type { Interactable } from '../../player/hands.ts';
import { outerTownBoards } from '../town/outer-town-boards.ts';
import { createPullSignal } from '../town/pull-signal.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { foghornNote } from '../../render/machine-sfx.ts';
import { QUAY_HANGOUT as site, quayHangoutAt } from '../../sim/railway-route.ts';
import { chimeCalls } from '../town/signal-timing.ts';
import { townReadyCue } from '../town/town-ready-cue.ts';
import { quayBellCrane } from './quay-bell-crane.ts';
import { createQuayToys } from './quay-town-toys.ts';
import { quayAlley } from './quay-alley-sync.ts';

const vecPoint = (u: number, l: number, y: number) => {
  const p = quayHangoutAt(u, l, y);
  return new THREE.Vector3(p.x, p.y, p.z);
};
const yaw = Math.atan2(site.nx, site.nz);

export function createQuayTownPlots(owner: OwnedView) {
  const entrance = townReadyCue(owner, vecPoint(-4, 16, 0), yaw);
  const plots = [createPlot(false), createPlot(true)];
  const targets: Interactable[] = [];
  owner.cleanup(() => quayAlley.enable(false));
  return {
    targets,
    update(dt: number) {
      targets.length = 0;
      entrance.reset();
      const states = plots.map((p) => p.boards.update(dt));
      quayAlley.enable(states.some((s) => s.active === 13));
      plots.forEach((p, i) => {
        p.update(states[i]!, dt);
        targets.push(...p.boards.targets);
      });
    },
  };
  function createPlot(second: boolean) {
    const point = (u: number, l: number, y: number) => vecPoint(u + (second ? 13 : 0), l, y);
    const names = [PLOT_NAMES[PLOT_KIND.foghorn]!, PLOT_NAMES[PLOT_KIND.skittles]!];
    if (second) names.push(PLOT_NAMES[PLOT_KIND.crane]!);
    const boards = outerTownBoards(owner, site, point, 4, 12, names, second ? 'quay.plot.65.' : 'quay.plot.', {
      second,
      entrance,
    });
    const { targets, near } = boards;
    let active = 0;
    const striker = point(0, 2, 1);
    const toys = createQuayToys(owner, point, yaw, quayAlley);
    const crane = second ? quayBellCrane(owner, point(0, -7, 0), yaw) : undefined;
    const note = (beat: number, soft = false) => foghornNote(striker.x, striker.z, beat, soft);
    const signal = createPullSignal(owner, {
      slot: second ? 65 : 64,
      event: 'foghorn',
      id: second ? 'quay.foghorn.65' : 'quay.foghorn',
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
      id: second ? 'quay.alley.65.reset' : 'quay.alley.reset',
      verb: '[Placeholder: Reset buoy pins]',
      at: point(1.6, 3.1, 0.9),
      run: quayAlley.reset,
    };
    return {
      boards,
      update(state: ReturnType<typeof boards.update>, dt: number) {
        active = state.active;
        crane?.(active === 16, state.preview === 16, dt, targets);
        const age = signal(targets);
        if (active === 13 && near(reset.at)) targets.push(reset);
        toys.update(active, state.preview, age, dt);
      },
    };
  }
}
