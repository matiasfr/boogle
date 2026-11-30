import * as THREE from 'three/webgpu';
import type { OwnedView } from '../../render/owned-view.ts';

export function seatMarker(owner: OwnedView, parent: THREE.Object3D, radius: number) {
  const geometry = new THREE.RingGeometry(radius * 0.67, radius, 24);
  const material = new THREE.MeshBasicMaterial({ color: 0xffda56, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(geometry, material);
  ring.rotation.x = -Math.PI / 2;
  ring.visible = false;
  parent.add(ring);
  owner.cleanup(() => {
    ring.removeFromParent();
    geometry.dispose();
    material.dispose();
  });
  return ring;
}
