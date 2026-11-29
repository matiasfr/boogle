import * as THREE from 'three/webgpu';
import { reducedMotion } from '../../constants.ts';
import { sampleWildlifeFriends } from '../../place/wildlife.ts';
import type { Interactable } from '../../player/hands.ts';
import { inputState } from '../../player/input-state.ts';
import { me } from '../../player/state.ts';
import { farGain } from '../../render/boing.ts';
import { knock } from '../../render/fanfare.ts';
import { createGhostOutlines } from '../../render/ghost-outline.ts';
import { thump } from '../../render/machine-sfx.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { chips } from '../../render/particle-effects.ts';
import { lowerParticleDetail } from '../../render/particles.ts';

export function canopyTeeterLog(owner: OwnedView, centre: THREE.Vector3, yaw: number) {
  const root = new THREE.Group();
  root.name = 'canopy.teeter-log';
  root.position.copy(centre);
  root.rotation.y = yaw;
  const pivot = new THREE.Group();
  pivot.name = 'teeter-pivot';
  pivot.position.y = 0.62;
  root.add(pivot);
  const palette = [0x8c5331, 0xe4b170, 0x327c70, 0xebaf3e].map((color) => new THREE.MeshStandardMaterial({ color }));
  const drumWood = new THREE.MeshStandardMaterial({ color: 0xe4b170, side: THREE.DoubleSide });
  palette.push(drumWood);
  function piece(parent: THREE.Group, shape: THREE.BufferGeometry, colour: number, x: number, y: number, z: number) {
    const mesh = new THREE.Mesh(shape, palette[colour]);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  piece(root, new THREE.CylinderGeometry(0.46, 0.46, 1.4, 10), 0, 0, 0.35, 0).rotation.x = Math.PI / 2;
  piece(pivot, new THREE.CylinderGeometry(0.27, 0.32, 7, 10), 1, 0, 0, 0).rotation.z = Math.PI / 2;
  for (const x of [-2.8, 2.8]) piece(pivot, new THREE.BoxGeometry(1.1, 0.13, 0.96), 2, x, 0.18, 0);
  for (const z of [-1.35, 1.35]) piece(root, new THREE.CylinderGeometry(0.13, 0.2, 5.5, 8), 0, -2.8, 2.75, z);
  piece(root, new THREE.BoxGeometry(0.35, 0.22, 3.1), 0, -2.8, 5.45, 0);
  for (const z of [-0.95, 0.95])
    piece(root, new THREE.ConeGeometry(0.45, 1.0, 3), 2, -2.8, 4.95, z).rotation.x = Math.PI;
  piece(root, new THREE.CylinderGeometry(0.48, 0.42, 0.64, 12, 1, true), 4, -2.8, 4.98, 0);
  const pod = piece(root, new THREE.SphereGeometry(0.28, 12, 8), 3, -2.8, 0.72, 0);
  pod.scale.y = 1.4;
  owner.add(root);
  owner.cleanup(() => palette.forEach((m) => m.dispose()));
  const ghost = createGhostOutlines(owner, 64);
  ghost.box(centre.x, centre.y + 0.62, centre.z, 7, 0.55, 0.64, yaw);
  ghost.commit();
  const end = (x: number, y: number) => root.localToWorld(new THREE.Vector3(x, y, 0));
  const high = end(2.8, 0.95),
    low = end(-2.8, 0.8),
    drum = end(-2.8, 4.65);
  const leaves = [new THREE.Color(0xf1bc4b), new THREE.Color(0xe5d57b)];
  let age = Infinity,
    contact = false;
  const near = (p: { x: number; y: number; z: number }, at: THREE.Vector3) =>
    Math.abs(p.y - at.y) < 1.0 && Math.hypot(p.x - at.x, p.z - at.z) < 0.95;
  function stomp() {
    if (!root.visible || age < 1.15) return;
    age = 0;
    thump(high.x, high.z);
    const body = me.body;
    if (body && !inputState.seated && !inputState.held && near(body.position, low)) {
      body.velocity.y = 9.5;
      me.coyote = 0;
    }
  }
  const action: Interactable = {
    id: 'canopy.teeter.stomp',
    verb: '[Placeholder: Stomp the seesaw]',
    at: high,
    run: () => {
      if (me.body && near(me.body.position, high)) stomp();
    },
  };
  return (active: number, preview: number, dt: number, targets: Interactable[]) => {
    root.visible = active === 17;
    ghost.mesh.visible = preview === 17 && !root.visible;
    if (!root.visible) {
      age = Infinity;
      contact = false;
      return;
    }
    const body = me.body;
    const onHigh = body && !inputState.seated && !inputState.held && near(body.position, high);
    if (onHigh) targets.push(action);
    const landing =
      !!(onHigh && body.velocity.y < -1.2) ||
      sampleWildlifeFriends().some((friend) => friend.dive && near(friend.point, high));
    if (landing && !contact) stomp();
    contact = landing;
    const before = age;
    age += dt;
    if (before < 0.48 && age >= 0.48) {
      knock(0.38, farGain(drum.x, drum.z));
      if (!reducedMotion)
        chips(drum.x, drum.y, drum.z, lowerParticleDetail() ? 5 : 10, centre.y, undefined, false, 0.7, leaves);
    }
    const flight = Math.min(1, age / 0.96);
    pod.position.y = 0.72 + (reducedMotion ? 0 : 4 * flight * (1 - flight) * 3.95);
    pivot.rotation.z = reducedMotion || age >= 1.15 ? 0.13 : 0.13 - 0.32 * Math.sin(Math.PI * Math.min(1, age / 0.65));
  };
}
