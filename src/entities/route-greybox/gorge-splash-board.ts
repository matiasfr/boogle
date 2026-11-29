import * as THREE from 'three/webgpu';
import { WALKABLE_NY } from '../../constants.ts';
import { forEachContact, type Body } from '../../physics/engine.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { instantiate } from '../../prefab/instantiate.ts';
import { me } from '../../player/state.ts';
import { inputState } from '../../player/input-state.ts';
import { remotes } from '../../netplay/net.ts';
import { bell } from '../../render/machine-sfx.ts';
import { splash } from '../../render/splash.ts';
import { standWhenClear } from '../railway/frame-occupied.ts';
import { GORGE_DECK, SPLASH_PLANK, SPLASH_RINGS, gorgeAt } from './massing.ts';

/** The plank acts only on its rider. Water entries are reconstructed from each visible avatar. */
export function gorgeSplashBoard(owner: OwnedView) {
  const plank = SPLASH_PLANK;
  const length = plank.tip - plank.root;
  const root = gorgeAt(plank.root, plank.c, GORGE_DECK);
  const axis = new THREE.Vector3(0.8565, 0, 0.5162).normalize();
  const yaw = -Math.atan2(axis.z, axis.x);
  const centre = gorgeAt(plank.root + length / 2, plank.c, GORGE_DECK + plank.rise / 2 - 0.08);
  const deck = instantiate(
    'ring.box-solid',
    {
      id: 'gorge.spring.deck',
      prefab: 'ring.box-solid',
      pos: [centre.x, centre.y, centre.z],
      rot: [yaw, 0, Math.atan2(plank.rise, length)],
      scale: [Math.hypot(length, plank.rise), 0.16, plank.width],
    },
    { owner },
  );
  deck.setEnabled(false);
  function supportedByPlank(body: Body) {
    let supported = false;
    forEachContact(
      body,
      (_nx, ny, _nz, other) => {
        supported = ny > WALKABLE_NY && deck.bodies.includes(other);
        return supported;
      },
      { support: true },
    );
    return supported;
  }
  const wood = new THREE.MeshStandardMaterial({ color: '#dfae79' });
  const coral = new THREE.MeshStandardMaterial({ color: '#f36b51' });
  const cream = new THREE.MeshStandardMaterial({ color: '#fff0c7' });
  const spring = new THREE.Group();
  spring.position.set(root.x, root.y - 0.08, root.z);
  spring.rotation.y = yaw;
  const blade = new THREE.Group();
  spring.add(blade);
  const timber = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(length, plank.rise), 0.16, plank.width), wood);
  timber.position.x = length / 2;
  blade.add(timber);
  for (const offset of [0.28, 0.56]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.017, plank.width), coral);
    stripe.position.set(length - offset, 0.085, 0);
    blade.add(stripe);
  }
  const water = new THREE.Group();
  const rings = SPLASH_RINGS.map(([a, c]) => {
    const hoop = new THREE.Group(),
      p = gorgeAt(a, c, 0.05);
    hoop.position.set(p.x, p.y, p.z);
    for (let i = 0; i < 8; i++) {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.15, 8, 6, Math.PI / 4), i % 2 ? cream : coral);
      arc.rotation.order = 'XYZ';
      arc.rotation.set(Math.PI / 2, 0, (i * Math.PI) / 4);
      hoop.add(arc);
    }
    water.add(hoop);
    return hoop;
  });
  owner.add(spring, water);
  owner.cleanup(() => {
    wood.dispose();
    coral.dispose();
    cream.dispose();
  });
  const last = new Map<string, THREE.Vector3>();
  let enabled = false,
    flex = 0,
    clock = 0,
    lastHit = -Infinity,
    lastRing = -1;
  function sample(id: string, p: { x: number; y: number; z: number }) {
    const prev = last.get(id);
    if (prev && prev.y > 0.8 && p.y <= 0.8 && Math.hypot(p.x - prev.x, p.y - prev.y, p.z - prev.z) < 8) {
      const t = (prev.y - 0.8) / (prev.y - p.y);
      const x = prev.x + (p.x - prev.x) * t,
        z = prev.z + (p.z - prev.z) * t;
      const i = rings.findIndex((r) => Math.hypot(r.position.x - x, r.position.z - z) < 1.4);
      if (i >= 0) {
        splash(x, z, 1, 0);
        bell(x, z, 90, 0.2, [660, 825, 990][i]);
        if (lastRing !== i && clock - lastHit < 3) bell(x, z, 90, 0.12, 495);
        lastRing = i;
        lastHit = clock;
      }
    }
    if (prev) prev.set(p.x, p.y, p.z);
    else last.set(id, new THREE.Vector3(p.x, p.y, p.z));
  }
  return (built: boolean, dt: number) => {
    if (built && !enabled) enabled = standWhenClear(deck.solids, () => deck.setEnabled(true));
    if (!built && enabled) {
      deck.setEnabled(false);
      enabled = false;
      last.clear();
    }
    spring.visible = water.visible = enabled;
    if (!enabled) return;
    clock += dt;
    flex = Math.max(0, flex - dt);
    blade.rotation.z = Math.atan2(plank.rise, length) + Math.sin(flex * 24) * flex * 0.1;
    rings.forEach((r, i) => {
      r.position.y = 0.09 + 0.055 * Math.sin(clock * 2 + i);
    });
    const body = me.body;
    if (body) {
      const p = body.position,
        dx = p.x - root.x,
        dz = p.z - root.z;
      const along = dx * axis.x + dz * axis.z,
        side = dz * axis.x - dx * axis.z;
      const forward = body.velocity.x * axis.x + body.velocity.z * axis.z;
      if (
        !inputState.seated &&
        !inputState.held &&
        along > length - 0.9 &&
        along < length + 0.25 &&
        Math.abs(side) <= plank.width / 2 &&
        p.y > root.y &&
        p.y < root.y + 1.25 &&
        forward > 1 &&
        body.velocity.y < 2 &&
        supportedByPlank(body)
      ) {
        const speed = Math.min(12, Math.max(4, forward * 1.35));
        const across = 2 + speed / 3;
        body.velocity.set(axis.x * speed - axis.z * across, 11, axis.z * speed + axis.x * across);
        me.springAirTime = 1.8;
        me.coyote = 0;
        flex = 0.7;
      }
      sample('', p);
    }
    for (const [id, friend] of remotes) if (friend.entered && friend.avatar) sample(id, friend.avatar.position);
    for (const id of last.keys()) if (id && !remotes.get(id)?.entered) last.delete(id);
  };
}
