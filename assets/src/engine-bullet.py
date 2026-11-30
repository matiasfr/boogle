"""Original Boogle power car. Game metres (x across, y up, z ahead) -> Blender (x,-z,y)."""
import bpy
import json
import math
import sys
from pathlib import Path

base = Path(__file__)
spec = json.loads(base.with_suffix('.json').read_text(encoding='utf-8-sig'))
body, stripe = spec['paintRegions'].values()
iron, glass, lamp = '282e39', '243547', 'fff1c6'
bpy.ops.wm.read_factory_settings(use_empty=True)
parts = []

def linear(c):
    c = int(c, 16) / 255
    return c / 12.92 if c < .04045 else ((c + .055) / 1.055) ** 2.4

def solid(rings, colors, cap=None):
    """Closed loft; front winding recalculated before export."""
    rows, cols = len(rings), len(rings[0])
    faces = [tuple(reversed(range(cols)))]
    paint = [colors[0]]
    for j in range(rows - 1):
        for i in range(cols):
            k = (i + 1) % cols
            faces.append((j*cols+i, j*cols+k, (j+1)*cols+k, (j+1)*cols+i))
            paint.append(colors[j])
    faces.append(tuple(range((rows-1)*cols, rows*cols)))
    paint.append(cap or colors[-1])
    mesh = bpy.data.meshes.new('section')
    mesh.from_pydata([(x,-z,y) for row in rings for x,y,z in row], [], faces)
    col = mesh.color_attributes.new(name='Col', type='FLOAT_COLOR', domain='CORNER')
    for face, c in zip(mesh.polygons, paint):
        rgb = tuple(linear(c[i:i+2]) for i in (0,2,4))
        for i in face.loop_indices:
            col.data[i].color = (*rgb, 1)
    obj = bpy.data.objects.new('section',mesh)
    bpy.context.collection.objects.link(obj)
    parts.append(obj)

def box(x0,x1,y0,y1,z0,z1,c):
    solid([[(x0,y,z0),(x0,y,z1),(x1,y,z1),(x1,y,z0)] for y in (y0,y1)], [c])

def node(name):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in parts:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    obj = bpy.context.object
    obj.name = name
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    parts.clear()


# Each nose break is a change in the direction of a broad panel. Straight
# sidewalls, horizontal ridge lines and two clipped shoulders meet at hard edges.
patches = {}
rear = spec['carriageRear']
door0,door1 = spec['door']
bay_edges = {z for bay in spec['windowBays'] for z in bay}
stations = [(z,1.22,2.96,.20) for z in sorted({rear,*bay_edges,door0,door1})]
stations += spec['noseSections']
def section(st,side):
    z,w,h,base = st
    height = h-base
    # The side wall stays in a single vertical plane; the stripe follows its chine.
    # A constant bevel angle makes the end edges of each shoulder panel
    # parallel even as the nose narrows. Every four-corner panel is planar.
    levels = [(0,0),(w-.065*height*.92,0),(w,.065),(w,.214),(w,.328),
              (w,.402),(w,.532),(w,.826),(w,.901),(w-.099*height*.84,1),(0,1)]
    return [(side*x,base+y*height,z) for x,y in levels]

def face(name,points,color):
    patches.setdefault(name,[]).append((points,color))

def inset(points, u0,u1,v0,v1, frame, surround, centre, color):
    """Cut a pane out of one plane. Four strips of actual frame enclose it."""
    def at(u,v):
        return tuple((1-v)*((1-u)*a+u*b)+v*((1-u)*d+u*c)
                     for a,b,c,d in zip(*points))
    inside=[at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1)]
    for i in range(4):
        n=(i+1)%4
        face(frame,[points[i],points[n],inside[n],inside[i]],surround)
    face(centre,inside,color)

for a,b in zip(stations,stations[1:]):
    middle=(a[0]+b[0])/2
    door=door0 < middle < door1
    windshield=a[0] == spec['noseSections'][0][0]
    crew_window=any(left < middle < right for left,right in spec['windowBays'])
    for side in (-1,1):
        back,front=section(a,side),section(b,side)
        for k in range(len(back)-1):
            points=[back[k],front[k],front[k+1],back[k+1]]
            frame='shell'
            if door and 3<=k<=7: frame='door_right' if side==1 else 'door_left'
            paint=iron if k<3 else stripe if k==4 else body
            if door and frame!='shell':
                # Paint slim full-height jambs on the moving panel. They travel
                # with the door and stay legible across each body colour.
                trim=.026
                def along(p,q,t):
                    return tuple(v+(w-v)*t for v,w in zip(p,q))
                p0,p1,p2,p3=points
                q0,q1=along(p0,p1,trim),along(p0,p1,1-trim)
                q3,q2=along(p3,p2,trim),along(p3,p2,1-trim)
                face(frame,[p0,q0,q3,p3],iron)
                face(frame,[q1,p1,p2,q2],iron)
                points=[q0,q1,q2,q3]
            if door and k==5:
                inset(points,.82,.90,.12,.86,frame,body,frame,iron)
            elif (crew_window or door or door1 < middle < .64) and k==6:
                inset(points,.09,.91,.035,.965,frame,body,frame if door else 'canopy',glass)
            elif windshield and k in (6,9):
                # Broad front brow and sill, centre pillar at the seam of the
                # two roof faces, and an unbroken body-coloured corner post.
                inset(points,.095,.925,.055,.95,frame,body,'canopy',glass)
            elif a[0]==3.23 and k==9:
                # Black lamp housing in the flat hood, with warm enamel inside.
                inset(points,.23,.79,.10,.50,frame,body,'headlamp_bezels',iron)
            else: face(frame,points,paint)
# All quads are defined longitudinally first. Wind outward by inspecting
# their half of the shell; each face lies entirely on one side of the centre.
for polygons in patches.values():
    for pts,_ in polygons:
        if sum(p[0] for p in pts)>0: pts.reverse()
for pts,_ in patches.pop('headlamp_bezels'):
    inset(pts,.12,.88,.18,.82,'shell',iron,'shell',lamp)

for station,reverse in [(stations[0],True),(stations[-1],False)]:
    pts=section(station,1)+list(reversed(section(station,-1)[1:-1]))
    if reverse: pts.reverse()
    centre=(0,(station[2]+station[3])/2,station[0])
    for i,pt in enumerate(pts):
        face('shell',[pt,pts[(i+1)%len(pts)],centre],body)

def skin(name, polygons):
    vertices,indices,faces=[],{},[]
    for pts,_ in polygons:
        face=[]
        for pt in pts:
            pt=tuple(round(v,7) for v in pt)
            if pt not in indices:
                indices[pt]=len(vertices)
                vertices.append((pt[0],-pt[2],pt[1]))
            face.append(indices[pt])
        faces.append(face)
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],faces)
    attr=mesh.color_attributes.new(name='Col',type='FLOAT_COLOR',domain='CORNER')
    for poly,(_,c) in zip(mesh.polygons,polygons):
        poly.use_smooth=False
        rgb=tuple(linear(c[i:i+2]) for i in (0,2,4))
        for i in poly.loop_indices: attr.data[i].color=(*rgb,1)
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    # A shallow shell thickness gives the open doorway a visible return.
    mod=obj.modifiers.new('Skin thickness','SOLIDIFY')
    mod.thickness=.012
    mod.offset=-1
    if name!='canopy':
        # Separate vertex paint for the inside lining, including the backs
        # of the sliding doors. The solidify modifier marks its inner faces.
        for slot in ('outer finish','inner finish'):
            mesh.materials.append(bpy.data.materials.get(slot) or bpy.data.materials.new(slot))
        mod.material_offset=1
        bpy.context.view_layer.objects.active=obj
        bpy.ops.object.modifier_apply(modifier=mod.name)
        lining=tuple(linear(c) for c in ('42','4c','58'))
        colors=obj.data.color_attributes['Col']
        for poly in obj.data.polygons:
            if poly.material_index==1:
                for i in poly.loop_indices: colors.data[i].color=(*lining,1)
        obj.data.materials.clear()
    return obj

for name,polys in patches.items(): skin(name,polys)

# Floor, driver's seat and rear crew bench inside the actual shell.
floor=spec['floor']
box(-1.08,1.08,floor-.09,floor,rear+.08,1.82,iron)
for x,y,z in [spec['seat'],(.44,1.27,-5.95)]:
    box(x-.22,x+.22,floor,y-.1,z-.17,z+.17,iron)
    box(x-.28,x+.28,y-.1,y,z-.28,z+.28,'687785')
    box(x-.28,x+.28,y-.005,y+.48,z-.29,z-.20,'435769')
box(-.8,.8,1.32,1.52,1.39,1.66,iron)
_,y,z=spec['rearCoupling']
# Raised gangway surround and inset vestibule at the coupled end.
box(-.60,.60,.67,2.60,rear-.13,rear-.004,iron)
box(-.49,.49,.77,2.49,rear-.18,rear-.125,'424a54')
box(-.38,.38,.81,2.34,rear-.20,rear-.175,'232a33')
box(-.15,.15,y-.10,y+.10,z,rear+.05,iron)
node('interior')
# Bogie frames own their four axle wheels. Origins sit on their kingpins.
for index, pivot in enumerate(spec['bogies']):
    box(-.43,.43,.34,.55,pivot-.68,pivot+.68,iron)
    for dz in [-spec['axleSpacing']/2,spec['axleSpacing']/2]:
        for side in [-1,1]:
            r=spec['wheelRadius']
            rings=[[(side*.5+dx,r+r*math.cos(i*math.tau/20),
                     pivot+dz+r*math.sin(i*math.tau/20)) for i in range(20)] for dx in (-.072,.072)]
            solid(rings,[iron])
    node('bogie_'+str(index))
    bpy.context.scene.cursor.location=(0,-pivot,r)
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
bpy.ops.export_scene.gltf(filepath=sys.argv[-1],export_format='GLB',export_yup=True,
    export_apply=True,export_materials='NONE',export_vertex_color='ACTIVE',export_animations=False)
