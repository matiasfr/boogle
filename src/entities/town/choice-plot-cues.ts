import type { Object3D, Mesh, MeshStandardMaterial, Vector3 } from 'three/webgpu';
import { COLORS, reducedMotion } from '../../constants.ts';
import { remotes } from '../../netplay/net.ts';
import { knock } from '../../render/fanfare.ts';
import { splash } from '../../render/splash.ts';
import { chordSound } from '../../features/honk.ts';
import { farGain } from '../../render/boing.ts';
import { createPrefabBatch, instantiate } from '../../prefab/instantiate.ts';
import type { OwnedView } from '../../render/owned-view.ts';

export function plotFence(owner: OwnedView, centre: Vector3, yaw: number) {
  const batch = createPrefabBatch('town.plot-stakes', 12, owner);
  const records = (['town.plot-stakes', 'town.plot-stake-bands', 'town.plot-string'] as const).map((prefab, i) =>
    instantiate(
      prefab,
      { id: prefab, prefab, pos: [centre.x, centre.y, centre.z], rot: [yaw, 0, 0] },
      { owner, batch: { target: batch, index: i * 4 } },
    ),
  );
  return (visible: boolean) => {
    batch.mesh.visible = visible;
    for (const record of records) record.setEnabled(visible);
  };
}

export function createChoiceCues(owner: OwnedView, choices: { kind: number; root: Object3D }[]) {
  const boards = choices.map(({ kind, root }) => {
    const topper = root.getObjectByName('choice-topper')!;
    const flags = root.getObjectByName('choice-bunting')!;
    const ring = root.getObjectByName('friend-ring') as Mesh<never, MeshStandardMaterial>;
    ring.material = ring.material.clone();
    owner.cleanup(() => ring.material.dispose());
    return { kind, root, topper, flags, ring };
  });
  let previousOffer = false,
    lastFocus = 0;
  return (offered: boolean, ready: boolean, focus: number, winner: number, seconds: number) => {
    let left: (typeof boards)[number] | undefined, right: typeof left;
    for (const b of boards) {
      if (previousOffer && winner === b.kind) {
        const p = b.root.position;
        splash(p.x, p.z, 0.35, p.y + 2.6);
        chordSound([330, 415, 494], 0.12 * farGain(p.x, p.z, 6400));
      }
      b.flags.visible = b.ring.visible = false;
      b.topper.position.y = 0;
      if (!offered || !b.root.visible) continue;
      if (!left) left = b;
      else right = b;
      if (ready && !reducedMotion) b.topper.position.y = 0.06 * Math.sin(seconds * 3);
    }
    if (left && right) {
      const a = left.root.position,
        b = right.root.position;
      const dx = b.x - a.x,
        dz = b.z - a.z;
      left.flags.visible = true;
      left.flags.scale.x = Math.hypot(dx, dz);
      left.flags.rotation.order = 'YXZ';
      left.flags.rotation.y = Math.atan2(-dz, dx) - left.root.rotation.y;
      left.flags.rotation.x = ready && !reducedMotion ? 0.32 * Math.sin(seconds * 5) : 0;
      for (const remote of remotes.values()) {
        if (!remote.entered || !remote.avatar) continue;
        const p = remote.avatar.position;
        const side = friendBoard(p, a, b);
        if (!side) continue;
        const ring = (side === 1 ? left : right).ring;
        ring.visible = true;
        ring.material.color.set(COLORS[remote.colorIdx] ?? COLORS[0]!);
      }
    }
    if (focus && lastFocus && focus !== lastFocus) knock(0.3, 0.5);
    lastFocus = focus;
    previousOffer = offered;
    return offered
      ? choicePreview(left?.kind ?? 0, right?.kind ?? left?.kind ?? 0, focus, ready, seconds, reducedMotion)
      : 0;
  };
}

type Point = { x: number; y: number; z: number };
export function friendBoard(p: Point, a: Point, b: Point) {
  const da = (p.x - a.x) ** 2 + (p.y - a.y - 1) ** 2 + (p.z - a.z) ** 2;
  const db = (p.x - b.x) ** 2 + (p.y - b.y - 1) ** 2 + (p.z - b.z) ** 2;
  return Math.min(da, db) > 2.2 ** 2 ? 0 : da <= db ? 1 : 2;
}

// Board copy is placeholder wording for the owner, indexed by Plot.kind.
const subtitles = [
  '',
  'Bounce on mushrooms',
  'Play brass horns',
  'Glide a disc',
  'Putt three cups',
  'Dunk a baker',
  'Glide from lookout',
  'Ring harbour bell',
  'Echo canyon calls',
  'Hook swinging rings',
  'Bounce through hoops',
  'Play bamboo chimes',
  'Sound harbour foghorn',
  'Bowl buoy pins',
];

export function offerLines(name: string, kind: number, money: number, price: number) {
  return ['[Placeholder: PICK 1 OF 2]', name, '[Placeholder: ' + subtitles[kind] + ']', String(money), String(price)];
}

export function choicePreview(
  first: number,
  second: number,
  focused: number,
  ready: boolean,
  seconds: number,
  still: boolean,
) {
  if (focused) return focused;
  if (!ready) return 0;
  return still || Math.floor(seconds / 4) % 2 === 0 ? first : second;
}
