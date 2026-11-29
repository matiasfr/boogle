import { BoxGeometry, ConeGeometry, Group, Mesh, MeshStandardMaterial, TorusGeometry } from 'three/webgpu';
import { COLORS, reducedMotion } from '../../constants.ts';
import { remotes } from '../../netplay/net.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { signBoard } from '../../render/sign-board.ts';
import { readyBoards, browsingFriend } from './ready-boards.ts';

type Point = { x: number; y: number; z: number };
export function townReadyCue(owner: OwnedView, at: Point, faceYaw: number) {
  const root = new Group();
  const sign = signBoard(undefined, { w: 1.8, h: 0.38, px: 512, foot: 1.5, posts: 'one' });
  sign.mesh.rotation.y = faceYaw;
  sign.g.fillStyle = '#369f91';
  sign.g.fillRect(0, 0, sign.cw, sign.ch);
  sign.g.font = 'bold 44px system-ui';
  sign.g.fillStyle = '#ffffff';
  sign.g.textAlign = 'center';
  sign.g.textBaseline = 'middle';
  sign.g.fillText('[Placeholder: Plot ready!]', sign.cw / 2, sign.ch / 2, sign.cw * 0.94);
  sign.painted();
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
  root.add(sign.mesh, arm, ring);
  root.position.set(at.x, at.y, at.z);
  root.visible = false;
  const geometries = [spar.geometry, flag.geometry, ring.geometry, sign.mesh.geometry];
  owner.add(root);
  for (const geometry of geometries) geometry.dispose();
  owner.cleanup(() => {
    sign.dispose();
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
