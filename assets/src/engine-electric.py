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


# Clipped front corners, a broad flat windscreen and a short wedge down to the coupler.
def profile(y, width, reach, station):
    x, z, cap = station
    return (width*x, y, z + (1 if z > 0 else -1)*reach*cap)


stations = []
for end in (1,-1):
    for x, reach in [(1,0),(1,.68),(.83,.96),(.65,1),(-.65,1),(-.83,.96),(-1,.68),(-1,0)]:
        stations.append((end*x,end*shoulder,reach))
    for z in (d1,d0,-d0,-d1):
        stations.append((-end,end*z,0))

# Height, half width, forward extent from the shoulder, finish of the band above.
levels = [
    (.68,h-.24,nose-.17,'equipment'),(.87,h-.09,nose+.02,'equipment'),
    (1.16,h,nose-.01,'body'),(1.43,h,nose-.055,'accent'),
    (1.55,h,nose-.085,'body'),(1.80,h,nose-.16,'equipment'),
    (1.89,h-.025,nose-.19,'glass'),(2.86,h-.13,nose-.53,'equipment'),
    (2.99,h-.17,nose-.59,'body'),(3.16,h-.28,nose-.70,'roof')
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
        if (side and low[0] >= 1.80 and abs(mid) < d1) or (region == 'glass' and not side and max(a[2],b[2]) < .68):
            region = 'body'
        if region == 'accent' and not side and max(a[2],b[2]) > .68:
            region = 'equipment'
        name = region if region in ('body','accent') else 'equipment'
        pts = [profile(*level[:3],st) for st,level in ((a,low),(b,low),(b,high),(a,high))]
        if doorway and .87 <= low[0] < 2.86:
            # The whole door slides into its pocket, carrying both paint colours.
            name = doorname
            pts = [(x*.986,y,z) for x,y,z in pts]
        normal = ((a[0]+b[0])/2, 0, (1 if mid>0 else -1)*(a[2]+b[2]))
        skin(pts,colors[region],name,normal)
        if side and abs(mid) >= d0:
            # Dark cabin lining behind enamel. The opposite door is visible from the open doorway.
            lining = [(x*.96,y,z) for x,y,z in pts]
            skin(lining,iron,doorname if doorway and .87 <= low[0] < 2.86 else 'equipment',(-normal[0],0,0))
# Close the roof, including the tapered ends.
skin([profile(*levels[-1][:3],st) for st in stations],dark,'equipment',(0,1,0))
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
        # Lights follow the crash mask around the cheek. Width is signed about the nose centre.
        def lamp_point(x,y,proud):
            idx = next(i for i in range(len(levels)-1) if levels[i][0] <= y <= levels[i+1][0])
            lo,hi = levels[idx:idx+2]
            t = (y-lo[0])/(hi[0]-lo[0])
            w = lo[1]+(hi[1]-lo[1])*t
            r = lo[2]+(hi[2]-lo[2])*t
            cap = 1 if x<=.65 else 1-.04*(x-.65)/.18 if x<=.83 else .96-.28*(x-.83)/.17
            return (side*w*x,y,end*(shoulder+r*cap+proud))
        for side in (-1,1):
            # Split each lens and bezel where the cheek changes plane.
            for left,right,bottom,thickness,color,offset in [
                (.30,.92,1.34,.195,dark,.028),(.35,.88,1.387,.098,'ddfcff',.047)]:
                cuts=[left,.65,.83,right]
                for x0,x1 in zip(cuts,cuts[1:]):
                    def led_height(x):
                        return bottom + .23*(x-left)
                    shape=[(x0,led_height(x0)),(x1,led_height(x1)),
                           (x1,led_height(x1)+thickness),(x0,led_height(x0)+thickness)]
                    skin([lamp_point(x,y,offset) for x,y in shape],color,'equipment',(side*.15,0,end))
        # A graphite impact fairing below the paint, with a stepped central drawgear recess.
        for side in (-1,1):
            verts=[(side*x,y,end*z) for x,y,z in
                   [(.18,.67,4.23),(.82,.76,4.17),(1.00,1.15,4.15),(.26,1.20,4.33),
                    (.17,.67,3.99),(.80,.74,3.91),(.98,1.08,3.90),(.25,1.08,4.04)]]
            faces=[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)]
            mesh(verts,faces if end*side>0 else [f[::-1] for f in faces],'596873')
        for width,y0,y1,color,offset in ((.35,2.88,2.99,dark,.02),(.28,2.905,2.965,'ddfcff',.035)):
            side=1
            skin([lamp_point(x,y,offset) for x,y in [(-width,y0),(width,y0),(width,y1),(-width,y1)]],
                 color,'equipment',(0,0,end))

if DETAIL:
    for side in (-1,1):
        def span(x0,x1):
            return sorted((side*x0,side*x1))
        # Three roof-edge intake cassettes and two inset service panels beneath them.
        for z in (-.83,0,.83):
            box(span(1.075,1.16),(2.55,2.89),(z-.37,z+.37),dark)
            for y in (2.60,2.71,2.81):
                box(span(1.156,1.175),(y,y+.035),(z-.31,z+.31),iron)
        for z in (-.60,.60):
            box(span(1.16,1.19),(1.81,2.38),(z-.51,z+.51),iron)
            box(span(1.185,1.201),(1.85,2.34),(z-.47,z+.47),body,'body')
        for z in (-.79,0,.79):
            box(span(.80,.96),(.43,.87),(z-.36,z+.36),iron)
            box(span(.95,.975),(.48,.80),(z-.31,z+.31),dark)
    # Low converter housing behind the raised, insulated collector.
    box((-.63,.63),(3.14,3.38),(-2.04,-.58),iron)
    for z in (-1.78,-1.32,-.86):
        box((-.53,.53),(3.37,3.42),(z-.17,z+.17),dark)
    box((-.57,.57),(3.14,3.24),(.06,1.60),iron)
    for x in (-.36,.36):
        for z in (.28,1.38):
            rod((x,3.22,z),(x,3.46,z),.089,chrome)
            for y in (3.27,3.36):
                rod((x,y,z),(x,y+.045,z),.14,'78aaa9')
        rod((x,3.46,.20),(x,3.46,1.46),.066,dark,'pantograph')
    # Cant the two sides out at the elbows; head-on the arms describe a second diamond.
    for side in (-1,1):
        for end in (-1,1):
            heel=(side*.21,3.46,.83)
            elbow=(side*.62,3.89,.83+end*.79)
            head=(side*.17,4.32,.83)
            rod(heel,elbow,.055,chrome,'pantograph',10)
            rod(elbow,head,.051,iron,'pantograph',10)
        rod((side*.36,3.46,.83),(side*.21,3.46,.83),.065,dark,'pantograph')
    rod((-.63,4.32,.83),(.63,4.32,.83),.06,chrome,'pantograph')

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
