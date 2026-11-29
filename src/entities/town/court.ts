import * as THREE from 'three/webgpu';
import { cheerAround } from '../../place/folk.ts';
import { cheerSite } from './play.ts';
import { discPath } from './disc-path.ts';
import { TOWN_CENTRE, TOWN_COURT, TOWN_GROUND } from '../../place/town-plan.ts';
import { ORIGIN } from '../../place/layout.ts';
import { H, insidePlace, surfaceHeight } from '../../place/terrain.ts';
import { crossedGoal, throughMouth } from './court-crossing.ts';
import { definitions } from '../../prefab/catalogue.ts';
import { instantiate, liftOrWait } from '../../prefab/instantiate.ts';
import { loadLevelArtifact } from '../../prefab/validate.ts';
import { me } from '../../player/state.ts';
import { bell } from '../../render/machine-sfx.ts';
import { remotes } from '../../netplay/net.ts';
import { COLORS, reducedMotion } from '../../constants.ts';
import { confetti, knock, near } from '../../render/fanfare.ts';
import { lowerParticleDetail } from '../../render/particles.ts';
import { splash } from '../../render/splash.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { ball, remoteBallHolder, respawnBall } from '../ball/state.ts';
import { setToyGround } from '../../physics/toy-ground.ts';
import { frameHasRemote } from '../railway/frame-occupied.ts';
import level from '../../../content/built/levels/town-court.json' with { type: 'json' };

export function useHomeToyGround() {
  setToyGround({
    under: surfaceHeight,
    floorBelow: (x, _y, z) => surfaceHeight(x, z),
    inside: insidePlace,
    spawn: { x: ORIGIN.x + TOWN_COURT.centre.x, z: ORIGIN.z + TOWN_COURT.centre.z },
    sproutable: (x, z) => Math.hypot(x - ORIGIN.x - TOWN_CENTRE.x, z - ORIGIN.z - TOWN_CENTRE.z) <= TOWN_GROUND.r,
  });
}

type CourtVisitor = {
  peer: string;
  entered: boolean;
  colorIdx: number;
  avatar?: { position: { x: number; z: number } } | null;
};
export function courtFriend(friends: Iterable<CourtVisitor>, holder: string | null) {
  let nearby: number | null = null;
  for (const friend of friends) {
    if (!friend.entered || !friend.avatar) continue;
    const x = friend.avatar.position.x,
      z = friend.avatar.position.z;
    if (friend.peer === holder && Math.hypot(x - (ORIGIN.x + TOWN_CENTRE.x), z - (ORIGIN.z + TOWN_CENTRE.z)) <= 28)
      return friend.colorIdx;
    if (nearby === null && Math.hypot(x - (ORIGIN.x + TOWN_COURT.centre.x), z - (ORIGIN.z + TOWN_COURT.centre.z)) <= 10)
      nearby = friend.colorIdx;
  }
  return nearby;
}

export function createCourt(owner: OwnedView) {
  const [a, b] = TOWN_COURT.goals;
  const cheer = cheerSite(cheerAround);
  const sweep = discPath(owner);
  let pulled = -Infinity;
  function returnBall() {
    respawnBall();
    pulled = performance.now();
    const { x, z } = ball.body.position;
    knock(0.3, near(x, z) * 0.5);
    // The splash pool emits 10 + 55 * strength droplets: 16 or 32.
    if (!reducedMotion) splash(x, z, lowerParticleDetail() ? 6 / 55 : 0.4, surfaceHeight(x, z));
  }
  const records = loadLevelArtifact(level, definitions).placements.map((p) => {
    const point = p.id === 'town.goal-a' ? a : p.id === 'town.goal-b' ? b : TOWN_COURT.lever;
    const x = ORIGIN.x + point.x,
      z = ORIGIN.z + point.z;
    return instantiate(
      p.prefab,
      { ...p, pos: [x, H(x, z), z], rot: [point.yaw, 0, 0] },
      {
        owner,
        handlers: {
          'town.ball-return': () =>
            me.body && at.distanceTo(me.body.position) < 2.4
              ? [{ id: 'town.ball-return', verb: 'Bring the ball back', at, run: returnBall }]
              : [],
        },
      },
    );
  });
  const lever = records[2]!;
  const arm = lever.root.getObjectByName('lever-arm')!;
  // The coarse land triangles start climbing the bowl beneath the outer chalk line.
  const vertex = new THREE.Vector3();
  for (const record of records)
    record.root.traverse((part) => {
      if (!(part instanceof THREE.Mesh) || part.name !== 'chalk') return;
      const positions = part.geometry.getAttribute('position');
      for (let i = 0; i < positions.count; i++) {
        part.localToWorld(vertex.fromBufferAttribute(positions, i));
        positions.setY(i, positions.getY(i) + surfaceHeight(vertex.x, vertex.z) - record.root.position.y);
      }
      positions.needsUpdate = true;
      part.geometry.computeBoundingSphere();
    });
  const at: THREE.Vector3 = lever.attach('handle').at;
  const clearance = liftOrWait(
    records.map((record) => ({ shapes: record.solids, on: () => record.setEnabled(true) })),
    me.body,
    { lift: true, visitor: frameHasRemote },
  );
  const goals = records
    .filter((r) => r !== lever)
    .map((record) => ({
      root: record.root,
      flags: record.root.getObjectByName('goal-pennants')!,
      previous: new THREE.Vector3(),
      string: record.root.getObjectByName('bunting')!,
      last: -Infinity,
    }));
  const ring = records[0]!.root.getObjectByName('friend-ring') as THREE.Mesh<
    THREE.BufferGeometry,
    THREE.MeshStandardMaterial
  >;
  ring.material = ring.material.clone();
  owner.cleanup(() => ring.material.dispose());
  const current = new THREE.Vector3(),
    start = new THREE.Vector3(),
    end = new THREE.Vector3();
  let previousTime = NaN,
    previousEpoch = ball.e;
  const forget = () => {
    previousTime = NaN;
  };
  document.addEventListener('visibilitychange', forget);
  owner.cleanup(() => document.removeEventListener('visibilitychange', forget));
  return {
    targets: lever.targets,
    update(now: number) {
      if (clearance.waiting.length) clearance.retry(me.body);
      const pullAge = Math.max(0, (now - pulled) / 1000);
      arm.rotation.z = !reducedMotion && pullAge < 0.5 ? -0.9 * Math.sin((Math.PI * pullAge) / 0.5) : 0;
      const colour = courtFriend(remotes.values(), remoteBallHolder());
      ring.visible = colour !== null;
      if (colour !== null) ring.material.color.set(COLORS[colour] ?? COLORS[0]!);
      const path = sweep(now);
      for (const goal of goals) {
        goal.flags.rotation.z = reducedMotion ? 0 : 0.09 * Math.sin(now * 0.004);
        goal.root.worldToLocal(current.copy(ball.pose.p));
        const previous = goal.previous;
        if (
          goal.root.visible &&
          now - goal.last >= 700 &&
          ((previousEpoch === ball.e &&
            !ball.held &&
            crossedGoal(previous, current, Math.hypot(ball.pose.v.x, ball.pose.v.z), (now - previousTime) / 1000)) ||
            (path &&
              throughMouth(goal.root.worldToLocal(start.copy(path.start)), goal.root.worldToLocal(end.copy(path.end)))))
        ) {
          goal.last = now;
          cheer(now, goal.root.position.x, goal.root.position.z);
          bell(goal.root.position.x, goal.root.position.z);
          if (!reducedMotion) {
            const { x, y, z } = goal.root.position;
            confetti(x, y + TOWN_COURT.height, z, lowerParticleDetail() ? 12 : 24);
          }
        }
        const age = (now - goal.last) / 1000;
        goal.string.rotation.x = !reducedMotion && age < 0.7 ? Math.sin(age * 24) * Math.exp(-age * 6) : 0;
        previous.copy(current);
      }
      previousTime = ball.held || document.hidden ? NaN : now;
      previousEpoch = ball.e;
    },
  };
}
