// Built-GLB roundtrip inspection. No source repair, asset registration or browser ownership.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { NodeIO, type Mesh, type Primitive } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dequantize } from '@gltf-transform/functions';
import { MeshoptDecoder } from 'meshoptimizer';
import { Matrix4, Vector3 } from 'three';
import { findZfights, type Face } from '../../src/geometry/zfight.ts';
import { ROOT, sha } from './manifest.ts';

const args = process.argv.slice(2);
const scanOnly = args.length === 2 && args[0] === '--coplanar';
if ((!scanOnly && args.length !== 4) || args.includes('--help')) {
  console.log(
    'node dev/assets/inspect.ts <built.glb> <new-output-dir> <ortho-metres> <centre-x,y,z>\nnode dev/assets/inspect.ts --coplanar <built.glb>\nFixed game-axis frame; four columns front/side/back/three, rows clay/parts/wire/material. Run Blender outside the Codex sandbox.',
  );
  process.exit(args.includes('--help') ? 0 : 1);
}
const input = path.resolve(scanOnly ? args[1]! : args[0]!);
const bytes = fs.readFileSync(input);
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const doc = await io.readBinary(new Uint8Array(bytes));
const meshes = doc.getRoot().listMeshes();
function requirePositions(mesh: Mesh, primitive: Primitive, part: number) {
  const positions = primitive.getAttribute('POSITION');
  if (!positions)
    throw new Error(
      `Mesh ${meshes.indexOf(mesh)} (${JSON.stringify(mesh.getName())}), primitive ${part}: missing POSITION accessor`,
    );
  return positions;
}
let triangles = 0;
for (const mesh of meshes)
  for (const [part, primitive] of mesh.listPrimitives().entries()) {
    const positions = requirePositions(mesh, primitive, part);
    if (primitive.getMode() !== 4) throw new Error('Only triangle props/attachments are supported');
    triangles += (primitive.getIndices()?.getCount() ?? positions.getCount()) / 3;
  }
await doc.transform(dequantize());
// Inspect each scene independently in its authored pose. A triangle ID also catches
// overlapping faces within one indexed primitive.
const coplanar = doc
  .getRoot()
  .listScenes()
  .flatMap((scene, sceneIndex) => {
    const faces: Face[] = [];
    scene.traverse((node) => {
      const mesh = node.getMesh();
      if (!mesh) return;
      const matrix = new Matrix4().fromArray(node.getWorldMatrix());
      for (const [part, primitive] of mesh.listPrimitives().entries()) {
        const positions = requirePositions(mesh, primitive, part);
        const indices = primitive.getIndices();
        const solid = `${node.getName()}[${doc.getRoot().listNodes().indexOf(node)}]/${part}`;
        const vertices = Array.from({ length: positions.getCount() }, (_, i) =>
          new Vector3().fromArray(positions.getElement(i, [])).applyMatrix4(matrix).toArray(),
        );
        for (let i = 0; i < (indices?.getCount() ?? vertices.length); i += 3) {
          const points = [i, i + 1, i + 2].map((j) => vertices[indices?.getScalar(j) ?? j]!);
          faces.push({ piece: `${solid}/${i / 3}`, solid, points });
        }
      }
    });
    return findZfights(faces).map(({ a, b, area, separation }) => ({ sceneIndex, a, b, area, separation }));
  });
console.log(`${path.basename(input)}: ${coplanar.length} potentially visible coplanar triangle pairs (authored pose)`);
if (scanOnly) process.exit(0);
const out = path.resolve(args[1]!);
const scale = Number(args[2]),
  centre = args[3]!.split(',').map(Number);
if (!(scale > 0 && Number.isFinite(scale)) || centre.length !== 3 || !centre.every(Number.isFinite))
  throw new Error('Expected positive ortho metres and finite x,y,z centre');
fs.mkdirSync(out, { recursive: false });
fs.writeFileSync(path.join(out, 'built.glb'), bytes);
for (const extension of doc.getRoot().listExtensionsUsed())
  if (extension.extensionName === 'EXT_meshopt_compression') extension.dispose();
await io.write(path.join(out, 'decoded.glb'), doc);
const blender = process.env.BLENDER ?? '/Applications/Blender.app/Contents/MacOS/Blender';
const script = path.join(ROOT, 'dev/assets/inspect.py');
const settings = {
  input,
  hash: sha(bytes),
  bytes: bytes.length,
  triangles,
  coplanar,
  materials: doc.getRoot().listMaterials().length,
  scale,
  centre,
  node: process.version,
  inspectorHash: sha(Buffer.concat([fs.readFileSync(import.meta.filename), fs.readFileSync(script)])),
  nodes: doc
    .getRoot()
    .listNodes()
    .map((n) => ({ name: n.getName(), translation: n.getTranslation(), scale: n.getScale() })),
};
fs.writeFileSync(path.join(out, 'inspection.json'), JSON.stringify(settings, null, 2) + '\n');
const result = spawnSync(
  blender,
  ['-b', '--factory-startup', '--python-exit-code', '1', '--python', script, '--', out],
  { encoding: 'utf8', maxBuffer: 64 << 20 },
);
fs.writeFileSync(path.join(out, 'blender.log'), result.stdout + result.stderr);
if (result.error || result.status !== 0)
  throw new Error(`Blender failed; retained ${out}/blender.log: ${result.error ?? result.signal ?? result.status}`);
console.log(fs.readFileSync(path.join(out, 'metrics.json'), 'utf8'));
console.log(`Inspection: ${out}`);
