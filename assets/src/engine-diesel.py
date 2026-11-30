"""Round-one diesel. Game metres (+Y up, +Z forward), centred on A's frame at rail height."""
import json
import math
import runpy
import sys
import tempfile
from pathlib import Path

import bpy

here = Path(__file__)
# Evaluate the unchanged steam recipe in a private export directory to reuse its
# measured chassis, cab, stool, palette and mesh builder.
output_arg = sys.argv.index('--') + 1
out = sys.argv[output_arg]
with tempfile.TemporaryDirectory() as scratch:
    sys.argv[output_arg] = str(Path(scratch) / 'family.glb')
    try:
        family = runpy.run_path(str(here.with_name('engine.py')))
    finally:
        sys.argv[output_arg] = out
for obj in list(bpy.context.scene.objects):
    bpy.data.objects.remove(obj, do_unlink=True)
params = json.loads(here.with_suffix('.json').read_text())
parts = []
family['chassis'](parts, 'body', family['FRAME']['hz'])
# Omit the crank rods and brass steam-boiler saddles.
parts = [p for p in parts if p['m'] == 'body' and p['c'] != family['BRASS']]
parts = family['stretched_back'](family['scaled'](parts, family['S']), family['Z_FRONT'], family['D'])
family['walk_in_cab'](parts)
family['stool'](parts)
red, dark, cream = family['RED'], family['DARK'], params['accent']
for p in parts:
    if p['c'] == family['BRASS']:
        p['c'] = cream
floor, front, back = family['FLOOR'], family['FRONT'] - 0.1, family['Z_FRONT']
top = floor + params['hoodHeight']
width, depth = params['hoodHalfWidth'], params['noseDepth']

# A D-shaped footprint. Five horizontal contours give the shoulder and integral belt stripe
# a continuous return around the nose. Every contour terminates against the cab front.
verts, faces, colors = [], [], []
for j, (y, inset, color) in enumerate([
        (floor - 0.03, 0.035, red), (floor + 0.24, 0, red), (floor + 0.36, 0, cream),
        (top - 0.20, 0, red), (top - 0.06, 0.06, red), (top, 0.16, red)]):
    w = width - inset
    rim = [(-w, back), (w, back)]
    for k in range(11):
        angle = k * math.pi / 10
        rim.append((w * math.cos(angle), front - depth + (depth - inset) * math.sin(angle)))
    n = len(rim)
    verts.extend(family['G'](x, y, z + family['SHIFT']) for x, z in rim)
    if j:
        for k in range(n):
            a = (j-1)*n + k
            b = (j-1)*n + (k+1)%n
            faces.append((b, a, a+n, b+n))
            colors.append(color)
faces.extend([tuple(range(n)), tuple(reversed(range(len(verts)-n, len(verts))))])
colors.extend([red, red])
mesh = bpy.data.meshes.new('hood')
mesh.from_pydata(verts, [], faces)
mesh.update()
col = mesh.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
for face, color in zip(mesh.polygons, colors):
    for i in face.loop_indices:
        col.data[i].color = (*family['linear'](color), 1)
mesh.color_attributes.active_color = col
hood = bpy.data.objects.new('hood', mesh)
bpy.context.scene.collection.objects.link(hood)

# A single lamp nested into the rounded brow; its face stops inside the front beam.
lamp_y = top - 0.30
family['cz'](parts, 'body', dark, lamp_y, [front - 0.09, front + 0.035], 0.235, 20)
family['cz'](parts, 'body', cream, lamp_y, [front + 0.028, front + 0.059], 0.181, 20)
for y in (floor + 0.51, floor + 0.66, floor + 0.81):
    family['pair'](parts, 'body', '93261d', [width - 0.015, width + 0.052],
                   [y, y + 0.082], [back + 0.24, back + 1.25])
for z in (0.32, 1.01):
    family['cy'](parts, 'body', dark, z, [top - 0.02, top + 0.083], 0.285, seg=16)
    for dx in (-0.12, 0, 0.12):
        span = 0.20 if dx else 0.24
        family['box'](parts, 'body', '54565c', [dx-0.027, dx+0.027], [top+0.079, top+0.106], [z-span, z+span])
family['box'](parts, 'body', dark, [-0.18, 0.18], [top - 0.01, top + 0.28], [back + 0.22, back + 0.39])

for p in parts:
    for key in ('min', 'max', 'at'):
        if key in p:
            p[key][2] += family['SHIFT']
for module, bevel in [('body', 0.012), ('door', 0.006), ('stool', 0)]:
    obj = family['node']('engine_' + module, [p for p in parts if p['m'] == module], bevel)
    if module == 'body':
        bpy.context.view_layer.objects.active = obj
        obj.select_set(True)
        hood.select_set(True)
        bpy.ops.object.join()
        obj.select_set(False)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True, export_yup=True,
                          export_materials='NONE', export_vertex_color='ACTIVE', export_animations=False)
