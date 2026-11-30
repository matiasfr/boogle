"""Era 3. Game (x,y,z) -> Blender (x,-z,y), metres, mid-frame at rail height."""
import json
import math
import sys
from pathlib import Path
import bpy
from mathutils import Vector

src = Path(__file__)
spec = json.loads(src.with_suffix('.json').read_text())
body = spec['paintRegions']['body']
accent = spec['paintRegions']['accent']
dark, iron, chrome, glass = '242e37', '46525b', 'a8b2b0', '344f62'
h, shoulder, nose = spec['halfWidth'], spec['noseShoulder'], spec['noseLength']
d0, d1 = spec['door']
bpy.ops.wm.read_factory_settings(use_empty=True)
groups = {}

def xyz(p):
    return Vector((p[0], -p[2], p[1]))


def finish(obj, color, group):
    rgb = [int(color[i:i+2], 16) / 255 for i in (0, 2, 4)]
    col = obj.data.color_attributes.new(name='Col', type='BYTE_COLOR', domain='CORNER')
    for loop in col.data:
        loop.color_srgb = (*rgb, 1)
    groups.setdefault(group, []).append(obj)


def mesh(vertices, faces, color, group='equipment'):
    data = bpy.data.meshes.new(group)
    data.from_pydata([xyz(v) for v in vertices], [], faces)
    data.update()
    obj = bpy.data.objects.new(group, data)
    bpy.context.collection.objects.link(obj)
    finish(obj, color, group)


def box(x, y, z, color, group='equipment'):
    verts = [(a,b,c) for c in z for b in y for a in x]
    mesh(verts, [(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)], color, group)


def rod(a, b, radius, color, group='equipment', sides=16):
    start, end = xyz(a), xyz(b)
    delta = end - start
    bpy.ops.mesh.primitive_cylinder_add(vertices=sides, radius=radius, depth=delta.length, location=(start+end)/2)
    obj = bpy.context.object
    obj.rotation_euler = delta.to_track_quat('Z', 'Y').to_euler()
    finish(obj, color, group)



def skin(points, color, name, outward):
    # Author the enamel and glass as exterior skins. An occupant sees through the windscreen.
    a, b, c = (Vector(p) for p in points[:3])
    order = list(range(len(points)))
    if (b-a).cross(c-a).dot(Vector(outward)) < 0:
        order.reverse()
    mesh(points, [order], color, name)


# A station on the continuous skin. With increasing height the nose draws in and the roof rolls over.
# The accent dips below the headlights at the tip and kicks upward at the middle of the flank.
def profile(y, width, reach, t, station):
    x, z, cap = station
    tip = max(0, cap)
    sweep = (-.50*tip**2 + .17*(1 if z > 0 else 0)) if t == 'belt' else 0
    brow = .08*tip if t == 'brow' else 0
    return (width*x, y+sweep+brow, z + (1 if z > 0 else -1)*reach*tip)


stations = []
# Travel around both prows with a shared flat station at each door jamb.
for end in (1,-1):
    for k in range(17):
        a = k*math.pi/16
        stations.append((end*math.cos(a), end*shoulder, math.sin(a)))
    for z in (d1,d0,.16,-.16,-d0,-d1):
        stations.append((-end,end*z,0))

# height, half-width, longitudinal nose radius, optional sweep, paint for the band above.
levels = [
    (.81,h-.17,nose-.10,'','equipment'),(.97,h-.045,nose-.01,'','body'),
    (1.14,h,nose,'','body'),(1.57,h,nose-.04,'belt','accent'),
    (1.74,h,nose-.09,'belt','body'),(2.08,h-.015,nose-.17,'brow','accent'),
    (2.18,h-.022,nose-.23,'brow','glass'),(2.86,h-.12,nose-.72,'','accent'),
    (2.92,h-.14,nose-.78,'','body'),(3.06,h-.23,nose-.98,'','roof'),
    (3.15,h-.42,nose-1.14,'','roof')
]
colors = {'body':body,'accent':accent,'glass':glass,'roof':dark,'equipment':iron}
for i, a in enumerate(stations):
    b = stations[(i+1)%len(stations)]
    side = a[2] == b[2] == 0 and a[0] == b[0]
    mid = (a[1]+b[1])/2
    doorway = side and d0 < abs(mid) < d1
    doorname = 'door_' + ('right' if a[0]>0 else 'left') + ('_front' if mid>0 else '_rear')
    for low, high in zip(levels,levels[1:]):
        region = low[-1]
        if side and region in ('glass','accent') and low[0] >= 2.08 and abs(mid) < d1:
            region = 'body'
        name = region if region in ('body','accent') else 'equipment'
        pts = [profile(*level[:4],st) for st,level in ((a,low),(b,low),(b,high),(a,high))]
        if doorway and .97 <= low[0] < 2.86:
            # The whole door slides into its pocket, carrying both paint colours.
            name = doorname
            pts = [(x*.986,y,z) for x,y,z in pts]
        normal = ((a[0]+b[0])/2, 0, (1 if mid>0 else -1)*(a[2]+b[2]))
        skin(pts,colors[region],name,normal)
        if side and abs(mid) >= d0:
            # Dark cabin lining behind enamel. The opposite door is visible from the open doorway.
            lining = [(x*.96,y,z) for x,y,z in pts]
            skin(lining,iron,doorname if doorway and .97 <= low[0] < 2.86 else 'equipment',(-normal[0],0,0))
# Close the roof, including the tapered ends.
skin([profile(*levels[-1][:4],st) for st in stations],dark,'equipment',(0,1,0))
box((-.99,.99),(.96,spec['floor']),(-3.54,3.54),iron)
box((-.68,.68),(.55,.95),(-4,4),dark)
box((-.81,.81),(.46,.91),(-1.35,1.35),iron)
for end in (-1,1):
    box((-.14,.14),(.45,.59),sorted((end*3.94,end*4.35)),dark)
    for side in (-1,1):
        z = sorted((end*d0,end*d1))
        box(sorted((side*1.00,side*1.25)),(.77,.83),z,dark)
        name = 'door_' + ('right' if side>0 else 'left') + ('_front' if end>0 else '_rear')
        box(sorted((side*1.16,side*1.18)),(2.23,2.70),
            sorted((end*(d0+.20),end*(d1-.20))),glass,name)
    # Conductor's seat and the console behind each windscreen.
    x,y,z = spec['seat']
    rod((end*x,1.05,end*z),(end*x,y-.07,end*z),.075,iron)
    box((end*x-.24,end*x+.24),(y-.09,y),sorted((end*(z-.22),end*(z+.22))),dark)
    box((end*x-.23,end*x+.23),(y-.06,y+.40),sorted((end*(z-.23),end*(z-.17))),iron)
    box((-.73,.73),(1.45,1.94),sorted((end*3.24,end*3.42)),dark)

DETAIL = True
for end,label in ((1,'front'),(-1,'rear')):
    center = end*spec['bogieCentre']
    name = 'bogie_'+label
    box((-.72,.72),(.43,.72),(center-.83,center+.83),dark,name)
    for axle in (-1,1):
        z = center+axle*spec['bogieWheelbase']/2
        for side in (-1,1):
            x=side*spec['gauge']/2
            rod((x-.10,.41,z),(x+.10,.41,z),.41,dark,name,24)
            if DETAIL:
                rod((side*.65,.41,z),(side*.98,.41,z),.19,iron,name)
                rod((side*.97,.41,z),(side*1.012,.41,z),.135,chrome,name)
    for side in (-1,1):
        box(sorted((side*.78,side*.92)),(.35,.56),(center-.71,center+.71),iron,name)
        if DETAIL:
            rod((side*.94,.43,center-.38),(side*.94,.43,center+.38),.055,dark,name)
    if DETAIL:
        for x in (-.42,.42):
            tip=shoulder+nose-.13
            rod((x,1.36,end*(tip-.19)),(x,1.36,end*tip),.177,iron)
            rod((x,1.36,end*(tip-.006)),(x,1.36,end*(tip+.022)),.135,'ffe9bf')
        rod((0,2.26,end*(shoulder+nose-.23)),(0,2.86,end*(shoulder+nose-.72)),.031,chrome)
if DETAIL:
    # Raised monitor with chamfered ends and three broad inset panes on either side.
    outline = [(-1.93,3.135),(-1.59,3.35),(1.59,3.35),(1.93,3.135)]
    verts = [(x,y,z) for x in (-.64,.64) for z,y in outline]
    mesh(verts,[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],iron)
    for side in (-1,1):
        for z in (-.98,0,.98):
            box(sorted((side*.637,side*.652)),(3.18,3.29),(z-.41,z+.41),glass)
    box((-.38,.38),(3.34,3.41),(-.23,.23),dark)
    for x in (-.28,.28):
        points=[(x,3.43,0),(x,3.57,.81),(x,3.72,0),(x,3.57,-.81)]
        rod((x,3.40,0),points[0],.095,dark,'pantograph')
        for i,a in enumerate(points):
            rod(a,points[(i+1)%4],.047,chrome,'pantograph',10)
    rod((-.47,3.73,0),(.47,3.73,0),.052,iron,'pantograph')

for name, parts in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for obj in parts:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    obj = bpy.context.object
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    # Real pivot for each yawing bolster. Mesh coordinates become local to it.
    if name.startswith('bogie_'):
        pivot = xyz((0,.56,(1 if name.endswith('front') else -1)*spec['bogieCentre']))
        for vert in obj.data.vertices:
            vert.co -= pivot
        obj.location = pivot
    obj.name = 'electric_'+name
bpy.ops.export_scene.gltf(filepath=sys.argv[sys.argv.index('--')+1],export_format='GLB',export_yup=True,
                          export_materials='NONE',export_vertex_color='ACTIVE',export_animations=False)
