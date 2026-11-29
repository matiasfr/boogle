import { Color, Vector3 } from 'three/webgpu';
import { reducedMotion } from '../../constants.ts';
import { chordSound } from '../../features/honk.ts';
import { QUAY_CRANE } from '../../place/quay-crane.ts';
import { sampleWildlifeFriends, wildlifeRunnerNear } from '../../place/wildlife.ts';
import type { Interactable } from '../../player/hands.ts';
import { me } from '../../player/state.ts';
import { instantiate } from '../../prefab/instantiate.ts';
import { farGain } from '../../render/boing.ts';
import { createGhostOutlines } from '../../render/ghost-outline.ts';
import { bell } from '../../render/machine-sfx.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { chips } from '../../render/particle-effects.ts';
import { lowerParticleDetail } from '../../render/particles.ts';

export function quayBellCrane(owner: OwnedView, centre: Vector3, yaw: number) {
  const crane = instantiate(
    'town.quay-crane',
    {
      id: 'quay.bell-crane',
      prefab: 'town.quay-crane',
      pos: [centre.x, centre.y, centre.z],
      rot: [yaw, 0, 0],
    },
    { owner },
  );
  const swing = crane.root.getObjectByName('crane-pendulum')!;
  const fender = crane.root.getObjectByName('crane-fender')!;
  const bells = QUAY_CRANE.bellAngles.map((_, i) => crane.root.getObjectByName('crane-bell-' + i)!);
  const ghost = createGhostOutlines(owner, 96);
  ghost.box(centre.x, centre.y + 5, centre.z, 6.9, 0.32, 0.4, yaw);
  ghost.box(centre.x, centre.y + 1.2, centre.z, 1.16, 1.16, 1.16, yaw);
  ghost.commit();
  ghost.mesh.visible = false;
  crane.setEnabled(false);
  const spray = [new Color('#c4eced'), new Color('#eff9ed')];
  let chordSince = -Infinity;
  const lastHit = [-Infinity, -Infinity, -Infinity];
  const at = new Vector3();
  const bellAt = new Vector3();
  let angle = 0,
    velocity = 0,
    clock = 0,
    touched = false;
  function shove(from: { x: number; z: number }) {
    const side = (at.x - from.x) * Math.cos(yaw) - (at.z - from.z) * Math.sin(yaw);
    velocity = side >= 0 ? 2.35 : -2.35;
  }
  const action: Interactable = {
    id: 'quay.crane.shove',
    verb: '[Placeholder: Shove buoy]',
    at,
    run: () => {
      if (crane.root.visible && me.body && at.distanceTo(me.body.position) <= 2.1) shove(me.body.position);
    },
  };
  function ring(i: number) {
    const now = clock;
    lastHit[i] = now;
    bells[i]!.getWorldPosition(bellAt);
    bell(bellAt.x, bellAt.z, 80, 0.16, QUAY_CRANE.notes[i]);
    if (!reducedMotion)
      chips(bellAt.x, bellAt.y - 0.3, bellAt.z, lowerParticleDetail() ? 4 : 8, centre.y, undefined, false, 0.65, spray);
    if (lastHit.every((t) => t > chordSince && now - t <= 3)) {
      chordSound([...QUAY_CRANE.notes], 0.13 * farGain(centre.x, centre.z, 6400));
      chordSince = now;
    }
  }
  return (built: boolean, preview: boolean, dt: number, targets: Interactable[]) => {
    crane.setEnabled(built);
    ghost.mesh.visible = preview && !built;
    if (!built) {
      angle = velocity = 0;
      swing.rotation.z = 0;
      touched = false;
      lastHit.fill(-Infinity);
      return;
    }
    fender.getWorldPosition(at);
    const runner = wildlifeRunnerNear(sampleWildlifeFriends(), at, 1.32);
    if (runner && !touched) shove(runner);
    touched = !!runner;
    if (me.body && at.distanceTo(me.body.position) <= 2.1) targets.push(action);
    // Bound the integration step so a hitch cannot skip a bell on the return swing.
    for (let left = Math.min(0.25, dt); left > 0;) {
      const step = Math.min(left, 1 / 120),
        old = angle;
      left -= step;
      clock += step;
      velocity -= (5.4 * Math.sin(angle) + 0.38 * velocity) * step;
      angle += velocity * step;
      if (Math.abs(angle) > QUAY_CRANE.limit) {
        angle = Math.sign(angle) * QUAY_CRANE.limit;
        velocity *= -0.45;
      }
      QUAY_CRANE.bellAngles.forEach((edge, i) => {
        if ((old - edge) * (angle - edge) <= 0 && old !== angle && clock - lastHit[i]! > 0.22) ring(i);
      });
    }
    swing.rotation.z = angle;
    fender.getWorldPosition(at);
    bells.forEach((b, i) => {
      const age = clock - lastHit[i]!;
      b.rotation.x = age < 1 ? 0.36 * Math.exp(-4 * age) * Math.sin(age * 22) : 0;
    });
  };
}
