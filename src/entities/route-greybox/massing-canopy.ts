// Canopy's static massing and extras are compiled level placements (src/content/levels/leg3.ts): the isle's beach and
// the bay row's bank, Canopy Town's platforms and deck, the Notch board, and the isle's, islets' and trunks' colliders
// (the horizon draws them). This view reads no progress.
import level from '../../../content/built/levels/canopy.json' with { type: 'json' };
import cleft from '../../../content/built/levels/canopy-cleft.json' with { type: 'json' };
import { createPrefabBatch, instantiate } from '../../prefab/instantiate.ts';
import { setTerrainKit } from '../../prefab/builders/terrain-kit.ts';
import { loadLevelArtifact } from '../../prefab/validate.ts';
import { terrainKitGeometry } from '../terrain-kit/geometry.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import { compiled as records, definitions } from '../../prefab/catalogue.ts';
import { leg2Massing, leg2Extras, leg2Placements } from './leg2-draw.ts';
import { AREA_CENTRES, coverNear } from './leg2-layout.ts';
// At the cloth post the short fascia and the two bents beneath it carry the loading wear.
// Keep the sheltered inner piles and the platform rubbing strips in their original timber.
const loadingTimber: Readonly<Record<string, string>> = {
  'canopy.freight-edge-2': '#82694f',
  'canopy.freight-edge-3': '#a38a70',
  'canopy.freight-cap-4': '#92785c',
  'canopy.freight-cap-5': '#887054',
  'canopy.freight-pile-4-0': '#82694f',
  'canopy.freight-pile-5-0': '#7c634a',
};
const placements = leg2Massing(level).map((p) => {
  const colour = loadingTimber[p.id];
  return colour ? { ...p, params: { ...p.params, colour } } : p;
});
export const canopyMassing = () => placements;
export function canopyExtras(owner: OwnedView) {
  void terrainKitGeometry()
    .then((pieces) => {
      if (!owner.alive) return;
      setTerrainKit(pieces);
      const beds = [...loadLevelArtifact(cleft, definitions).placements];
      // The north run ends at x=-1077. Turn its last course into the low bank along the
      // next solid edge, from (-1076.89, -342.61) to (-1085.05, -342.11).
      beds.push({
        id: 'cleft-north-return',
        prefab: 'terrain.chalk-bed',
        pos: [-1080.97, 11, -340.9],
        rot: [0.06, 0, 0],
        scale: [0.82, 1.1, 2.2],
      });
      const target = createPrefabBatch('terrain.chalk-bed', beds.length, owner);
      beds.forEach((p, index) =>
        instantiate(p.prefab, p, { owner, batch: { target, index }, still: true }).setEnabled(true),
      );
    })
    .catch((error: unknown) => console.warn('[canopy] cliff kit load failed', error));
  return leg2Extras(owner, level);
}
/** Canopy mounts far enough out to cover every solid of it, the isle, its beach and both chalk islets to their far
 * tips, not the usual 400 m, so a swimmer meets no solid before it exists (dev/level/route-leg3.ts checks it). */
export const canopyNear = coverNear(leg2Placements(level), records.prefabs, AREA_CENTRES.canopy);
/** Canopy isle's ground height at (x, z), or null off it: the leg view's bents and head 2's steps stand on it. */
export { isleGround as canopyGround } from '../../content/levels/leg3.ts';
