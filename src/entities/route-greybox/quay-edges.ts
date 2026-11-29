import * as THREE from 'three/webgpu';
import { instantiate } from '../../prefab/instantiate.ts';
import { material } from '../../render/materials.ts';
import { mulberry32 } from '../../sim/rng.ts';
import { WALL_LEG } from '../../sim/railway-lines.ts';
import { legDone, legRow } from '../../sim/railway-queries-route.ts';
import { RAIL_LEGS } from '../../sim/railway-route.ts';
import { railwayWorldRead } from '../railway/state.ts';
import type { OwnedView } from '../../render/owned-view.ts';

const caveLeg = RAIL_LEGS.findIndex((leg) => leg.id === 'cave');

export function mountQuayEdges(owner: OwnedView) {
  // Local x runs along the platforms. Local z points out across the straight dock face.
  const root = new THREE.Group();
  root.name = 'Port Quay freight edges';
  root.position.set(137.6, 0, 942.25);
  root.rotation.y = Math.atan2(-17.75, -17.6);
  const boxes: { matrix: THREE.Matrix4; colour: string }[] = [];
  function box(x: number, y: number, z: number, w: number, h: number, d: number, colour: string, yaw = 0) {
    const matrix = new THREE.Matrix4().makeRotationY(yaw).scale(new THREE.Vector3(w, h, d));
    boxes.push({ matrix: matrix.setPosition(x, y, -z), colour });
  }
  const timber = '#7a5430';
  // Face the slab in two battered courses. The long front keys into both returns,
  // with a shorter return where the ramp-side apron meets the east end.
  const stone = ['#827e73', '#969083', '#888578'];
  function course(x: number, z: number, dx: number, dz: number, y: number, h: number, depth: number) {
    const length = Math.hypot(dx, dz);
    const bays = Math.ceil(length / 3.6);
    const yaw = Math.atan2(dz, dx);
    for (let i = 0; i < bays; i++) {
      const t = (i + 0.5) / bays;
      box(x + dx * t, y, z + dz * t, length / bays - 0.035, h, depth, stone[i % stone.length]!, yaw);
    }
  }
  for (const [y, h, depth] of [
    [1.52, 1.12, 0.46],
    [2.51, 0.86, 0.28],
  ] as const) {
    course(-26, 18, 52, 0, y, h, depth);
    course(-26, 17.85, 0, -14, y, h, depth);
    course(26, 17.85, 0, -5.85, y, h, depth);
  }
  // The freight apron steps back twice along its water-facing rim.
  for (const [x, z, dx, dz] of [
    [26, -7.8, 9, 0],
    [35, -7.8, 0, -4.2],
    [35, -12, 13, 0],
    [48, -12, 0, -12],
    [48, -24, 16, 0],
  ] as const) {
    course(x, z, dx, dz, 2.35, 0.66, 0.32);
    course(x, z, dx, dz, 2.84, 0.3, 0.2);
  }

  // Road zero terminates on the raised yard. A second pair of cheeks cups its stop posts.
  for (const side of [-1, 1]) {
    box(0.12 + side * 1.31, 4.04, -9.47, 0.22, 0.28, 1.24, timber);
  }
  box(0.12, 4.03, -8.95, 2.44, 0.26, 0.24, '#644a34');

  // The seaward platform bears on a wider stone toe. Each end turns back
  // against its solid cheek, leaving the approach ramp and crossing uncovered.
  course(-20, 7.8, 40, 0, 3.17, 0.38, 0.64);
  course(20.09, 7.8, 0, -4, 3.18, 0.4, 0.48);
  for (const end of [-1, 1]) {
    box(end * 16.9, 3.54, 7.8, 5.8, 0.36, 0.34, timber);
    box(end * 19.91, 3.55, 7.71, 0.43, 0.36, 0.31, timber, (-end * Math.PI) / 4);
  }
  box(20.03, 3.54, 5.71, 0.31, 0.36, 3.74, timber);

  // Low stacks beside the apron lip and the platform ends, clear of the crossing and yard.
  for (const [x, base, z] of [
    [-27, 3.02, -10],
    [-25.9, 3.02, -10],
    [-27, 4.02, -10],
    [18.2, 3.9, 7.05],
    [17.1, 3.9, 7.05],
    [18.2, 4.9, 7.05],
  ] as const) {
    const centre = root.localToWorld(new THREE.Vector3(x, base + 0.5, -z));
    instantiate(
      'greybox.collider',
      {
        id: `quay.crate-${x}-${base}`,
        prefab: 'greybox.collider',
        pos: [centre.x, centre.y, centre.z],
        rot: [root.rotation.y, 0, 0],
        scale: [1, 1.02, 1.02],
      },
      { owner, still: true },
    ).setEnabled(true);
    box(x, base + 0.5, z, 1, 1, 1, '#a8703a');
    for (const offset of [-0.32, 0.32]) box(x + offset, base + 0.5, z, 0.09, 1.02, 1.02, timber);
  }

  // Two staggered courses wrap the seaward end of the resident slab, below the dock fascia.
  for (let course = 0; course < 2; course++) {
    for (let i = 0; i < 4; i++) {
      box(
        -26 + course * 0.28,
        0.65 + course * 0.48,
        5 + i * 3.4 + course * 0.45,
        2.4 - course * 0.8,
        0.56,
        3.37,
        ['#827e73', '#969083', '#888578'][(i + course) % 3]!,
      );
    }
  }
  // Retain the raised yard along its east edge. The six-metre opening is the yard ramp.
  for (const [start, end] of [
    [-66, -40],
    [-34, -7.8],
  ] as const) {
    const mid = (start + end) / 2;
    course(22, start, 0, end - start, 3.24, 0.44, 0.42);
    box(22.05, 3.67, mid, 0.12, 0.42, end - start, timber);
    const corner = start === -66 ? start : end;
    course(22, corner, -4.2, 0, 3.25, 0.46, 0.36);
    box(19.9, 3.68, corner, 4.2, 0.4, 0.2, timber);
    for (let z = start + 0.2; z < end; z += 5) box(22.14, 3.46, z, 0.18, 0.86, 0.32, '#594533');
  }
  // Broken cinders collect along the margins of the cart approach, outside the worn wheel paths.
  const random = mulberry32(1749);
  for (const side of [-1, 1]) {
    for (let cluster = 0; cluster < 24; cluster++) {
      const x = 25.8 + random() * 8;
      const z = -37 + side * (1.9 + random() * 4);
      for (let chip = 0; chip < 5; chip++) {
        const width = 0.04 + random() * 0.1;
        box(
          x + random() - 0.5,
          3.027,
          z + random() - 0.5,
          width,
          0.018,
          width * 0.65,
          random() < 0.6 ? '#696158' : '#908578',
          random() * Math.PI,
        );
      }
    }
  }
  // Last in the batch so the cribs appear with the terminal and retire when the Wall rails run through.
  const permanentCount = boxes.length;
  for (const track of [-2, 2]) {
    for (const x of [23.9, 24.95]) box(x, 3.15, track - 0.17, 0.34, 0.42, 3.24, timber);
    for (const side of [-1, 1]) box(24.28, 3.46, track - 0.17 + side * 1.51, 1.92, 0.2, 0.24, '#644a34');
  }
  const cube = new THREE.BoxGeometry();
  const mesh = new THREE.InstancedMesh(cube, material('timber', { colour: '#ffffff' }), boxes.length);
  boxes.forEach(({ matrix, colour }, i) => {
    mesh.setMatrixAt(i, matrix);
    mesh.setColorAt(i, new THREE.Color(colour));
  });
  root.add(mesh);
  owner.add(root);
  cube.dispose();
  function update() {
    const read = railwayWorldRead();
    const world = read?.whole() && read.world();
    mesh.count = world && legDone(world, caveLeg) && legRow(world, WALL_LEG).laid === 0 ? boxes.length : permanentCount;
  }
  update();
  return update;
}
