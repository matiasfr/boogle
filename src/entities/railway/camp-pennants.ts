// Two post extensions and their tapered cloth share the station bill's lifetime and one opaque draw.
import * as THREE from 'three/webgpu';
import { modelWorldMatrix, positionGeometry, uv, vec3, vec4 } from 'three/tsl';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { reducedMotion } from '../../constants.ts';
import { autoRung, DETAIL_RUNGS, graphicsInitial, onGraphicsChange } from '../../graphics-settings.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { windAt, windDirection } from '../../render/wind.ts';

export function mountCampPennants(owner: OwnedView, board: THREE.Mesh, width: number, top: number) {
  const parts: THREE.BufferGeometry[] = [];
  const paint = (geometry: THREE.BufferGeometry, ink: string) => {
    const color = new THREE.Color(ink);
    const colors: number[] = [];
    for (let i = 0; i < geometry.getAttribute('position').count; i++) colors.push(color.r, color.g, color.b);
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    parts.push(geometry);
  };
  for (const side of [-1, 1]) {
    const x = side * (width / 2 + 0.12);
    const pole = new THREE.BoxGeometry(0.1, 1.8, 0.1).translate(x, top + 0.9, 0);
    const poleUV = pole.getAttribute('uv');
    for (let i = 0; i < poleUV.count; i++) poleUV.setXY(i, 0, 0);
    paint(pole, '#81562e');

    const xyz: number[] = [],
      weights: number[] = [],
      indices: number[] = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      const upper = top + 1.72 - 1.05 * u;
      xyz.push(x + 0.52 * u, upper, 0.06);
      weights.push(u, 0);
      if (i < 8) {
        xyz.push(x + 0.52 * u, upper - 0.72 * (1 - u), 0.06);
        weights.push(u, 1);
        const a = 2 * i;
        indices.push(a, a + 1, a + 2);
        if (i < 7) indices.push(a + 2, a + 1, a + 3);
      }
    }
    const cloth = new THREE.BufferGeometry();
    cloth.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
    cloth.setAttribute('uv', new THREE.Float32BufferAttribute(weights, 2));
    cloth.setIndex(indices);
    cloth.computeVertexNormals();
    paint(cloth, side < 0 ? '#e95126' : '#f4ae23');
  }
  const geometry = mergeGeometries(parts)!;
  for (const part of parts) part.dispose();
  const material = new THREE.MeshStandardNodeMaterial({
    vertexColors: true,
    flatShading: true,
    side: THREE.DoubleSide,
  });
  if (!reducedMotion) {
    const weight = uv().x;
    const world = modelWorldMatrix.mul(vec4(positionGeometry, 1)).xyz;
    // Sample the same gust a little later along the fabric to roll the fold out from the pin.
    const gust = windAt(world.sub(vec3(weight.mul(9), 0, 0)));
    const yaw = board.rotation.y;
    const along = windDirection.x.mul(Math.cos(yaw)).sub(windDirection.y.mul(Math.sin(yaw)));
    const across = windDirection.x.mul(Math.sin(yaw)).add(windDirection.y.mul(Math.cos(yaw)));
    const reach = gust.mul(0.45).add(1.15);
    material.positionNode = positionGeometry.add(
      vec3(along.mul(reach), gust.mul(0.53).add(0.62), across.mul(reach)).mul(weight),
    );
  }
  geometry.computeBoundingSphere();
  geometry.boundingSphere!.radius += 2;
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'Camp pennants';
  board.add(mesh);
  const detail = () => {
    const rung = graphicsInitial('detail', ['auto', ...DETAIL_RUNGS], 'auto');
    mesh.visible = rung === 'auto' ? autoRung() === 0 : rung === 'full';
  };
  detail();
  owner.cleanup(onGraphicsChange(detail));
  owner.cleanup(() => {
    geometry.dispose();
    material.dispose();
  });
}
