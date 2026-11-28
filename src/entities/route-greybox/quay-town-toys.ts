import * as THREE from 'three/webgpu';
import type { OwnedView } from '../../render/owned-view.ts';
import { createGhostOutlines } from '../../render/ghost-outline.ts';
import { bell, thump } from '../../render/machine-sfx.ts';
import { inputState } from '../../player/input-state.ts';
import { me } from '../../player/state.ts';
import { remotes } from '../../netplay/net.ts';
import { createBuoyAlley } from './buoy-alley.ts';

export function createQuayToys(
  owner: OwnedView,
  point: (u: number, l: number, y: number) => THREE.Vector3,
  yaw: number,
) {
  const horn = new THREE.Group(),
    lane = new THREE.Group();
  horn.position.copy(point(0, 0, 0));
  horn.rotation.y = yaw;
  lane.position.copy(point(2.5, -3, 0));
  lane.rotation.y = yaw + Math.PI;
  const mats = [0x825339, 0xd6aa52, 0x3a5153, 0xf6e3b6, 0xb94737, 0x318d91].map(
    (color) => new THREE.MeshStandardMaterial({ color }),
  );
  function mesh(root: THREE.Object3D, geo: THREE.BufferGeometry, colour: number, x: number, y: number, z: number) {
    const m = new THREE.Mesh(geo, mats[colour]!);
    m.position.set(x, y, z);
    root.add(m);
    return m;
  }
  const pipe = (root: THREE.Object3D, a: number, b: number, h: number, c: number, x: number, y: number, z: number) =>
    mesh(root, new THREE.CylinderGeometry(a, b, h, 16), c, x, y, z);
  pipe(horn, 0.38, 0.52, 1.3, 2, 0, 3.66, 0);
  const mouth = pipe(horn, 0.98, 0.25, 1.9, 1, 0, 4.6, 0.75);
  mouth.rotation.x = Math.PI / 2 - 0.2;
  const bore = pipe(horn, 0.82, 0.82, 0.02, 2, 0, 4.8, 1.69);
  bore.rotation.x = mouth.rotation.x;
  pipe(horn, 0.035, 0.035, 1.75, 2, 0, 1.83, 2);
  mesh(horn, new THREE.TorusGeometry(0.14, 0.05, 8, 20), 1, 0, 0.9, 2);
  const lamp = pipe(horn, 0.29, 0.29, 0.52, 3, 1.65, 3.5, 0);
  lamp.material = lamp.material.clone();
  lamp.material.emissive.setHex(0xffbd54);
  owner.cleanup(() => lamp.material.dispose());
  pipe(horn, 0.1, 0.4, 0.25, 2, 1.65, 3.87, 0);
  const mist = mesh(horn, new THREE.TorusGeometry(0.85, 0.11, 8, 36), 3, 0, 4.8, 1.8);
  mist.visible = false;
  const rings: { mesh: typeof mist; start: number }[] = [];
  const model = createBuoyAlley();
  for (const side of [-1, 1]) mesh(lane, new THREE.BoxGeometry(0.14, 0.18, 14), 0, side * 2.45, 0.09, 7);
  mesh(lane, new THREE.BoxGeometry(4.9, 0.05, 14), 0, 0, 0.025, 7);
  mesh(lane, new THREE.TorusGeometry(0.55, 0.04, 8, 32), 3, 0, 0.07, 1).rotation.x = Math.PI / 2;
  const ball = mesh(lane, new THREE.SphereGeometry(0.49, 16, 12), 1, 0, 0.55, 1);
  mesh(ball, new THREE.TorusGeometry(0.484, 0.026, 6, 24), 4, 0, 0, 0).rotation.x = Math.PI / 2;
  const pins = model.pins.map((p, i) => {
    const root = new THREE.Group();
    lane.add(root);
    pipe(root, 0.22, 0.36, 0.8, i % 2 ? 4 : 5, 0, 0.46, 0);
    pipe(root, 0.29, 0.33, 0.21, 3, 0, 0.52, 0);
    pipe(root, 0.055, 0.22, 0.38, i % 2 ? 4 : 5, 0, 1.05, 0);
    root.position.set(p.x, 0, p.z);
    return root;
  });
  const lever = new THREE.Group();
  lever.position.copy(point(1.6, 3.1, 0.08));
  lever.rotation.y = yaw;
  mesh(lever, new THREE.BoxGeometry(0.52, 0.3, 0.45), 0, 0, 0.15, 0);
  pipe(lever, 0.055, 0.07, 0.7, 2, 0, 0.56, 0).rotation.z = -0.3;
  mesh(lever, new THREE.SphereGeometry(0.13), 4, 0.1, 0.87, 0);
  owner.add(horn, lane, lever);
  owner.cleanup(() => mats.forEach((m) => m.dispose()));
  const plans = [createGhostOutlines(owner, 128), createGhostOutlines(owner, 896)] as const;
  const box = (index: 0 | 1, u: number, l: number, y: number, w: number, h: number, d: number) => {
    const p = point(u, l, y);
    plans[index].box(p.x, p.y, p.z, w, h, d, yaw);
  };
  box(0, 0, 0.8, 4.55, 1.7, 1.7, 2.2);
  for (const u of [0.05, 4.95]) box(1, u, -10, 0.09, 0.14, 0.18, 14);
  for (const p of model.pins) box(1, 2.5 - p.x, -3 - p.z, 0.64, 0.55, 1.16, 0.55);
  plans.forEach((p) => p.commit());
  const poses = new Map<string, THREE.Vector3>();
  const samples: THREE.Vector3[] = [];
  function add(id: string, p: { x: number; y: number; z: number }) {
    const index = poses.size;
    const pos = samples[index] ?? (samples[index] = new THREE.Vector3());
    lane.worldToLocal(pos.set(p.x, p.y, p.z));
    if (pos.y >= -0.4 && pos.y < 2.4 && Math.abs(pos.x) < 5 && pos.z > -3 && pos.z < 17) poses.set(id, pos);
  }
  return {
    reset: model.reset,
    flash(start: number) {
      let ring = rings.find((r) => start - r.start >= 3000);
      if (!ring) {
        ring = { mesh: mist.clone(), start };
        const vapour = mist.material.clone();
        vapour.transparent = true;
        vapour.depthWrite = false;
        ring.mesh.material = vapour;
        owner.cleanup(() => vapour.dispose());
        horn.add(ring.mesh);
        rings.push(ring);
      }
      ring.start = start;
    },
    update(active: number, preview: number, age: number, dt: number) {
      horn.visible = active === 12;
      lane.visible = lever.visible = active === 13;
      plans[0].mesh.visible = preview === 12;
      plans[1].mesh.visible = preview === 13;
      const now = performance.now();
      for (const ring of rings) {
        const t = (now - ring.start) / 1000;
        ring.mesh.visible = t < 3;
        if (!ring.mesh.visible) continue;
        ring.mesh.position.set(0.25 * Math.sin(t * 3), 4.8 + t * (1 + t), 1.8 + t * 3);
        ring.mesh.scale.setScalar(1 + t);
        ring.mesh.material.opacity = 0.72 * (1 - t / 3);
      }
      lamp.material.emissiveIntensity = age < 800 ? 1.9 - age / 500 : 0.3;
      if (!lane.visible) return;
      poses.clear();
      if (me.body && !inputState.held && !inputState.seated) add('local', me.body.position);
      for (const [id, r] of remotes) if (r.entered && r.avatar) add(id, r.avatar.position);
      const event = model.update(dt, poses);
      ball.position.set(model.ball.x, 0.55, model.ball.z);
      ball.rotation.x += (model.ball.vz * dt) / 0.49;
      ball.rotation.z -= (model.ball.vx * dt) / 0.49;
      pins.forEach((m, i) => {
        const p = model.pins[i]!,
          t = p.down ? 1 - Math.exp(-5 * p.age) : 0;
        m.position.set(p.x + p.dx * t, 0.05 + Math.sin(Math.PI * t) * 0.45, p.z + p.dz * t);
        m.rotation.set(p.dz * t * 1.45, 0, -p.dx * t * 1.45);
      });
      if (event.hits) thump(lane.position.x, lane.position.z);
      if (event.strike) bell(lane.position.x, lane.position.z);
    },
  };
}
