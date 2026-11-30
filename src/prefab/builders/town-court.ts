import * as THREE from 'three/webgpu';
import { registerBuilder } from '../builders.ts';
import { QUAY_CRANE, fenderAt } from '../../place/quay-crane.ts';
import { material } from '../../render/materials.ts';
import { TOWN_COURT, courtLength } from '../../place/town-plan.ts';

declare module '../names.ts' {
  interface BuilderNames {
    'town.ball-court': true;
    'town.ball-lever': true;
    'town.choice-board': true;
    'town.quay-crane': true;
    'town.golf-cup': true;
    'town.golf-tee': true;
    'town.dunk': true;
    'town.horn-pad': true;
  }
}
function piece(parent: THREE.Group, geometry: THREE.BufferGeometry, color: number, x: number, y: number, z: number) {
  const mesh = new THREE.Mesh(geometry, material('paintedToy', { colour: `#${color.toString(16).padStart(6, '0')}` }));
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
function brassHorn(root: THREE.Group, y: number, z: number) {
  const bell = new THREE.Group();
  bell.position.set(0, y, z);
  bell.rotation.set(1.05, 0, -0.45);
  root.add(bell);
  piece(bell, new THREE.CylinderGeometry(0.32, 0.07, 0.52, 16), 0xe8ac4f, 0, 0, 0);
  piece(bell, new THREE.CylinderGeometry(0.26, 0.26, 0.012, 16), 0x79502b, 0, 0.264, 0);
  piece(root, new THREE.CylinderGeometry(0.065, 0.065, 0.35, 10), 0x996326, 0, y - 0.16, z - 0.2);
}
function flag(root: THREE.Group) {
  piece(root, new THREE.CylinderGeometry(0.04, 0.04, 1.55), 0xffecc8, 0, 0.78, 0);
  piece(root, new THREE.BoxGeometry(0.48, 0.33, 0.055), 0xe74e43, 0.22, 1.38, 0);
}
registerBuilder('town.golf-cup', () => {
  const root = new THREE.Group();
  const rim = piece(root, new THREE.TorusGeometry(0.77, 0.085, 8, 28, Math.PI * 1.4), 0xffcf54, 0, 0.12, 0);
  rim.rotation.set(Math.PI / 2, 0, Math.PI * 0.8);
  piece(root, new THREE.CylinderGeometry(0.76, 0.76, 0.04), 0x298d82, 0, 0.045, 0);
  const pole = new THREE.Group();
  pole.name = 'flag';
  pole.position.z = -0.74;
  root.add(pole);
  flag(pole);
  return root;
});
registerBuilder('town.golf-tee', () => {
  const root = new THREE.Group();
  piece(root, new THREE.BoxGeometry(1.25, 0.045, 1.18), 0x298d82, 0, 0.03, 0);
  piece(root, new THREE.CylinderGeometry(0.24, 0.24, 0.025), 0xffecc8, 0, 0.067, 0);
  return root;
});
registerBuilder('town.dunk', () => {
  const root = new THREE.Group();
  piece(root, new THREE.CylinderGeometry(0.66, 0.65, 0.06), 0x48c0c3, 0, 0.04, 0);
  for (const x of [-0.64, 0.64]) piece(root, new THREE.BoxGeometry(0.1, 2.75, 0.12), 0xb67447, x, 1.38, -0.36);
  piece(root, new THREE.BoxGeometry(1.45, 0.13, 0.18), 0xffce61, 0, 2.65, -0.36);
  const bucket = new THREE.Group();
  bucket.name = 'bucket';
  bucket.position.set(0, 2.64, -0.22);
  root.add(bucket);
  piece(bucket, new THREE.CylinderGeometry(0.5, 0.34, 0.63, 16), 0x3c8798, 0, 0, 0);
  piece(bucket, new THREE.CylinderGeometry(0.46, 0.46, 0.02, 16), 0x82e5df, 0, 0.32, 0);
  for (const [radius, colour, z] of [
    [0.45, 0xc14a40, 0],
    [0.27, 0xffeec4, 0.07],
    [0.13, 0xd95a33, 0.14],
  ] as const)
    piece(root, new THREE.CylinderGeometry(radius, radius, 0.09, 24), colour, 0.78, 1.5, z).rotation.x = Math.PI / 2;
  return root;
});
registerBuilder('town.quay-crane', () => {
  const root = new THREE.Group();
  const wood = 0x995e37,
    iron = 0x3e5257;
  for (const x of [-3.1, 3.1]) {
    piece(root, new THREE.BoxGeometry(0.32, 5.05, 0.36), wood, x, 2.52, -0.72);
    piece(root, new THREE.BoxGeometry(0.37, 0.28, 0.42), iron, x, 0.35, -0.72);
    piece(root, new THREE.BoxGeometry(0.18, 1.75, 0.23), wood, x * 0.8, 4.42, -0.72).rotation.z = -Math.sign(x) * 0.75;
  }
  piece(root, new THREE.BoxGeometry(6.9, 0.32, 0.4), wood, 0, 5.06, -0.72);
  piece(root, new THREE.BoxGeometry(0.4, 0.3, 1.6), wood, 0, 5.1, -0.35);
  piece(root, new THREE.TorusGeometry(0.21, 0.07, 8, 16), iron, 0, 4.95, 0);
  const swing = new THREE.Group();
  swing.name = 'crane-pendulum';
  swing.position.y = QUAY_CRANE.pivot;
  root.add(swing);
  for (let i = 0; i < 12; i++) {
    const link = piece(swing, new THREE.TorusGeometry(0.096, 0.033, 6, 12), iron, 0, -0.15 - i * 0.263, 0);
    link.scale.y = 1.7;
    link.rotation.y = i % 2 ? 1.12 : 0;
  }
  const buoy = piece(swing, new THREE.SphereGeometry(QUAY_CRANE.radius, 24, 16), 0xd9543f, 0, -QUAY_CRANE.chain, 0);
  buoy.name = 'crane-fender';
  piece(
    swing,
    new THREE.SphereGeometry(QUAY_CRANE.radius + 0.006, 24, 4, 0, Math.PI * 2, Math.PI * 0.44, Math.PI * 0.12),
    0xffeed0,
    0,
    -QUAY_CRANE.chain,
    0,
  );
  QUAY_CRANE.bellAngles.forEach((angle, i) => {
    const p = fenderAt(angle),
      h = 4.9 - p.y - 0.35;
    piece(root, new THREE.CylinderGeometry(0.035, 0.035, h, 8), iron, p.x, 4.9 - h / 2, -0.72);
    const body = new THREE.Group();
    body.name = 'crane-bell-' + i;
    body.position.set(p.x, p.y + 0.35, -0.72);
    root.add(body);
    const gold = [0xbd8941, 0xd5a14a, 0xeabb52][i]!;
    piece(body, new THREE.CylinderGeometry(0.18, 0.39, 0.58, 20), gold, 0, -0.26, 0);
    piece(body, new THREE.TorusGeometry(0.38, 0.055, 8, 20), gold, 0, -0.54, 0).rotation.x = Math.PI / 2;
    piece(body, new THREE.SphereGeometry(0.11, 10, 8), iron, 0, -0.63, 0);
  });
  return root;
});
registerBuilder('town.choice-board', (params) => {
  const board = new THREE.Group();
  if (typeof params.faceHeight === 'number') board.position.y = params.faceHeight - 1.35;
  const root = new THREE.Group();
  root.name = 'choice-topper';
  board.add(root);
  if (params.kind === 1) {
    piece(root, new THREE.CylinderGeometry(0.12, 0.15, 0.34, 10), 0xffedcd, 0, 2.61, 0);
    piece(root, new THREE.SphereGeometry(0.36, 16, 8, 0, 2 * Math.PI, 0, Math.PI / 2), 0xdb4537, 0, 2.74, 0);
    for (const x of [-0.14, 0.14]) piece(root, new THREE.SphereGeometry(0.07, 8, 6), 0xffedcd, x, 2.93, 0.22);
  } else if (params.kind === 3) {
    piece(root, new THREE.CylinderGeometry(0.37, 0.34, 0.07, 24), 0xff4fa3, 0, 2.76, 0).rotation.x = 0.9;
  } else if (params.kind === 4) {
    const topper = new THREE.Group();
    topper.scale.setScalar(0.62);
    topper.position.y = 2.36;
    root.add(topper);
    flag(topper);
  } else if (params.kind === 5) {
    piece(root, new THREE.CylinderGeometry(0.34, 0.23, 0.45), 0x3c8798, 0, 2.75, 0).rotation.z = -0.55;
  } else if (params.kind === 6) {
    piece(root, new THREE.CylinderGeometry(0.17, 0.1, 0.72, 12), 0xd6aa52, 0, 2.8, 0).rotation.z = -1.12;
  } else if (params.kind === 7) {
    piece(root, new THREE.CylinderGeometry(0.14, 0.31, 0.4, 16), 0xd6aa52, 0, 2.8, 0);
    piece(root, new THREE.SphereGeometry(0.08, 10, 8), 0x724c2b, 0, 2.55, 0);
  } else if (params.kind === 9) {
    piece(root, new THREE.TorusGeometry(0.29, 0.07, 8, 20), 0xd6aa52, 0, 2.8, 0);
  } else if (params.kind === 10) {
    for (let i = -2; i <= 2; i++) {
      piece(root, new THREE.BoxGeometry(0.05, 0.66, 0.06), 0xe8b774, i * 0.16, 2.85, 0);
      piece(root, new THREE.BoxGeometry(0.72, 0.05, 0.06), 0x369f91, 0, 2.85 + i * 0.15, 0);
    }
  } else if (params.kind === 11) {
    piece(root, new THREE.BoxGeometry(0.8, 0.08, 0.12), 0x805535, 0, 3.12, 0);
    for (let i = -1; i <= 1; i++)
      piece(root, new THREE.CylinderGeometry(0.065, 0.065, 0.42 + i * 0.1, 8), 0xe1bb65, i * 0.23, 2.85 - i * 0.05, 0);
  } else if (params.kind === 17) {
    piece(root, new THREE.CylinderGeometry(0.12, 0.22, 0.34, 3), 0x925337, 0, 2.66, 0);
    piece(root, new THREE.BoxGeometry(0.96, 0.13, 0.23), 0xe8b576, 0, 2.85, 0).rotation.z = 0.27;
    piece(root, new THREE.SphereGeometry(0.14, 10, 8), 0xd8a227, -0.34, 2.87, 0);
  } else if (params.kind === 16) {
    piece(root, new THREE.BoxGeometry(0.1, 0.72, 0.1), 0x835032, -0.26, 2.84, 0);
    piece(root, new THREE.BoxGeometry(0.71, 0.09, 0.13), 0xba804b, 0, 3.16, 0);
    piece(root, new THREE.CylinderGeometry(0.023, 0.023, 0.29, 8), 0x384b50, 0.22, 2.99, 0);
    piece(root, new THREE.SphereGeometry(0.16, 12, 8), 0xea6248, 0.22, 2.71, 0);
    piece(root, new THREE.CylinderGeometry(0.16, 0.16, 0.08, 12), 0xffefcf, 0.22, 2.71, 0);
  } else if (params.kind === 15) {
    piece(root, new THREE.BoxGeometry(0.68, 0.1, 0.23), 0xe3bc88, -0.12, 2.83, 0).rotation.z = 0.16;
    piece(root, new THREE.TorusGeometry(0.19, 0.055, 8, 20), 0xff6953, 0.31, 2.56, 0).rotation.x = 0.65;
  } else if (params.kind === 14) {
    piece(root, new THREE.CylinderGeometry(0.11, 0.18, 0.5, 12), 0xd6aa52, 0, 2.7, 0);
    piece(root, new THREE.TorusGeometry(0.29, 0.065, 8, 24), 0xf3d49b, 0, 2.75, 0).rotation.x = 1.2;
  } else if (params.kind === 13) {
    piece(root, new THREE.CylinderGeometry(0.12, 0.21, 0.45, 12), 0xbd4b39, 0, 2.76, 0);
    piece(root, new THREE.CylinderGeometry(0.15, 0.17, 0.1, 12), 0xffedcd, 0, 2.77, 0);
    piece(root, new THREE.ConeGeometry(0.12, 0.23, 12), 0xbd4b39, 0, 3.1, 0);
  } else brassHorn(root, 2.79, 0);
  const ring = piece(root, new THREE.TorusGeometry(0.32, 0.052, 8, 24), 0xffffff, 0, 3.43, 0);
  ring.name = 'friend-ring';
  ring.visible = false;
  const flags = new THREE.Group();
  flags.name = 'choice-bunting';
  flags.position.y = 3.25;
  flags.visible = false;
  board.add(flags);
  piece(flags, new THREE.BoxGeometry(1, 0.045, 0.045), 0x78523c, 0.5, 0, 0);
  for (let i = 0; i < 5; i++)
    piece(
      flags,
      new THREE.ConeGeometry(0.09, 0.26, 3),
      i % 2 ? 0x369f91 : 0xe15b53,
      (i + 0.5) / 5,
      -0.135,
      0,
    ).rotation.z = Math.PI;
  return board;
});
registerBuilder('town.horn-pad', () => {
  const root = new THREE.Group();
  const disc = new THREE.Group();
  disc.name = 'pad-disc';
  root.add(disc);
  piece(disc, new THREE.CylinderGeometry(0.55, 0.55, 0.12, 24), 0xc08a40, 0, 0.06, 0);
  piece(disc, new THREE.CylinderGeometry(0.41, 0.42, 0.02, 24), 0xe8bb62, 0, 0.12, 0);
  brassHorn(root, 2.2, -1.0);
  return root;
});
registerBuilder('town.ball-lever', () => {
  const root = new THREE.Group();
  piece(root, new THREE.BoxGeometry(0.44, 0.4, 0.44), 0x71553b, 0, 0.2, 0);
  piece(root, new THREE.CylinderGeometry(0.042, 0.055, 0.55, 8), 0x92633f, 0, 0.895, -0.16);
  piece(root, new THREE.BoxGeometry(0.1, 0.25, 0.1), 0x92633f, 0, 0.51, -0.16);
  const stripes = [0xe15b53, 0xfff0d0, 0x369f91, 0xfff0d0, 0x447bc5, 0xfff0d0];
  for (const [i, colour] of stripes.entries())
    piece(root, new THREE.SphereGeometry(0.18, 4, 12, (i * Math.PI) / 3, Math.PI / 3), colour, 0, 1.17, -0.16);
  const arm = new THREE.Group();
  arm.name = 'lever-arm';
  arm.position.set(-0.06, 0.36, 0);
  root.add(arm);
  piece(arm, new THREE.CylinderGeometry(0.04, 0.055, 0.36, 8), 0xc5984d, 0.06, 0.17, 0).rotation.z = -0.35;
  piece(arm, new THREE.SphereGeometry(0.1, 10, 7), 0xdd543d, 0.12, 0.34, 0);
  return root;
});
registerBuilder('town.ball-court', (_params, _batch, placement) => {
  const root = new THREE.Group();
  const { width, height } = TOWN_COURT;
  const goalIndex = placement?.id === 'town.goal-a' ? 0 : 1;
  const side = goalIndex === 0 ? 1 : -1;
  const postX = (side * width) / 2;
  const mastTop = 5.2;
  piece(
    root,
    new THREE.CylinderGeometry(0.055, 0.065, mastTop - height, 8),
    0x92633f,
    postX,
    (mastTop + height) / 2,
    0,
  );
  const flags = new THREE.Group();
  flags.name = 'goal-pennants';
  flags.position.set(postX, mastTop, 0);
  // Both pairs fly south across the hall sightline despite the goals facing different bearings.
  flags.rotation.y = (-side * Math.PI) / 2 - TOWN_COURT.goals[goalIndex].yaw;
  root.add(flags);
  for (const [i, color] of [0xe15b53, 0x369f91].entries()) {
    const pennant = piece(flags, new THREE.ConeGeometry(0.52, 2.25, 3), color, side * 1.125, -0.46 - i * 0.95, 0);
    pennant.rotation.z = (-side * Math.PI) / 2;
  }
  if (side === 1) {
    const ring = piece(root, new THREE.TorusGeometry(0.22, 0.055, 8, 24), 0xffffff, postX, mastTop + 0.15, 0);
    ring.name = 'friend-ring';
    ring.visible = false;
  }
  const angle = (side * -Math.PI) / 9;
  for (const x of [-width / 2, width / 2]) {
    const length = (courtLength * (1 + (side * x) / 8.5)) / 2;
    const chalk = piece(
      root,
      new THREE.BoxGeometry(0.065, 0.02, length, 1, 1, 12),
      0xfff0c7,
      x + (Math.sin(angle) * length) / 2,
      0.018,
      (Math.cos(angle) * length) / 2,
    );
    chalk.rotation.y = angle;
    chalk.name = 'chalk';
  }
  const z = 0;
  for (const x of [-width / 2, width / 2])
    piece(root, new THREE.BoxGeometry(0.1, height, 0.1), 0x92633f, x, height / 2, z);
  piece(root, new THREE.BoxGeometry(width + 0.1, 0.1, 0.1), 0x92633f, 0, height, z);
  const string = new THREE.Group();
  string.name = 'bunting';
  string.position.set(0, height, z);
  root.add(string);
  piece(string, new THREE.CylinderGeometry(0.09, 0.155, 0.18, 4), 0xe4ad4d, 0, -0.15, 0);
  for (const [i, x] of [-0.84, -0.52, 0.52, 0.84].entries())
    piece(string, new THREE.ConeGeometry(0.14, 0.23, 3), i % 2 ? 0x55a99b : 0xe15b53, x, -0.115, 0).rotation.z =
      Math.PI;
  piece(root, new THREE.BoxGeometry(width, 0.02, 0.065, 8), 0xfff0c7, 0, 0.018, z).name = 'chalk';
  return root;
});
