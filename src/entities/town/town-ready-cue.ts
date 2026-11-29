import { BoxGeometry, ConeGeometry, Group, Mesh, MeshStandardMaterial, TorusGeometry } from 'three/webgpu';
import { COLORS, reducedMotion } from '../../constants.ts';
import { remotes } from '../../netplay/net.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { instantiate } from '../../prefab/instantiate.ts';
import { readyBoards, browsingFriend } from './ready-boards.ts';

type Point = { x: number; y: number; z: number };
export function townReadyCue(owner: OwnedView, at: Point, faceYaw: number) {
  const root = new Group();
  const sign = instantiate(
    'railway.waiting-board',
    {
      id: 'town.ready.' + at.x,
      prefab: 'railway.waiting-board',
      pos: [0, 0, 0],
      rot: [faceYaw, 0, 0],
      scale: [1.5, 1, 1],
      labels: { sign: 'ready' },
    },
    {
      owner,
      texts: { ready: ['[Placeholder: Plot ready!]'] },
      paintLabel: ({ g, cw, ch }, lines) => {
        g.fillStyle = '#369f91';
        g.fillRect(0, 0, cw, ch);
        g.font = `bold ${ch * 0.49}px system-ui`;
        g.fillStyle = '#fff';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(lines[0]!, cw / 2, ch / 2, cw * 0.94);
      },
    },
  );
  sign.setEnabled(true);
  const coral = new MeshStandardMaterial({ color: '#e15b53' });
  const finial = new MeshStandardMaterial();
  const arm = new Group();
  const flag = new Mesh(new ConeGeometry(0.23, 1.3, 3), coral);
  flag.rotation.x = Math.PI / 2;
  flag.position.set(0, 2.05, 0.56);
  const spar = new Mesh(new BoxGeometry(0.09, 0.09, 1.32), coral);
  spar.position.set(0, 2.23, 0.55);
  arm.add(spar, flag);
  const ring = new Mesh(new TorusGeometry(0.16, 0.055, 8, 20), finial);
  ring.position.y = 2.24;
  ring.rotation.y = faceYaw;
  root.add(arm, ring);
  root.position.set(at.x, at.y, at.z);
  root.visible = false;
  // add() installs owned clones. These three source geometries belong to the cue.
  const sources = [spar.geometry, flag.geometry, ring.geometry];
  owner.add(root);
  root.add(sign.root);
  owner.cleanup(() => {
    for (const source of sources) source.dispose();
    coral.dispose();
    finial.dispose();
  });
  const boards = readyBoards(at);
  return {
    reset() {
      boards.reset();
      flag.rotation.z = reducedMotion ? 0 : 0.09 * Math.sin(performance.now() * 0.004);
      root.visible = ring.visible = false;
    },
    board(p: Point, affordable: boolean) {
      if (!affordable) return;
      if (boards.consider(p, affordable)) {
        arm.rotation.y = Math.atan2(p.x - at.x, p.z - at.z);
        root.visible = true;
      }
      for (const friend of remotes.values()) {
        if (browsingFriend(friend, p)) {
          ring.visible = true;
          finial.color.set(COLORS[friend.colorIdx] ?? COLORS[0]!);
          break;
        }
      }
    },
  };
}
