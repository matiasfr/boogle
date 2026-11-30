"""Era 3. Game (x,y,z) -> Blender (x,-z,y), metres, mid-frame at rail height."""
import json
import math
import sys
from pathlib import Path
import bpy
from mathutils import Vector

src = Path(__file__)
base = json.loads(src.with_name('engine.json').read_text())
spec = json.loads(src.with_suffix('.json').read_text())
s, cab = base['scale'], base['cab']
inner, wall = cab['hxIn'], cab['wall']
hx = inner + wall
length = max((cab['zFront'] - cab['zBack']) * s, cab['post'] + cab['door'] + cab['ahead'])
shift = (length - (cab['zFront'] - cab['zBack']) * s) / 2
frame = base['frame']['hz'] * s + shift
width = base['frame']['hx'] * s
back = cab['zFront'] * s + shift - length
door0 = back + cab['post']
door1 = door0 + cab['door']
floor = cab['floor'] * s + .02
roof = floor + cab['fits'] + cab['headroom']
door_top = min(roof - .12, floor + cab['fits'] + cab['doorHead'])
red, ivory, dark, glass = 'e8392a', spec['ivory'], '24262c', '243443'
bpy.ops.wm.read_factory_settings(use_empty=True)
groups = {'body': [], 'door': [], 'stool': []}


def xyz(p):
    return Vector((p[0], -p[2], p[1]))


def finish(obj, color, group):
    rgb = [int(color[i:i+2], 16) / 255 for i in (0, 2, 4)]
    col = obj.data.color_attributes.new(name='Col', type='BYTE_COLOR', domain='CORNER')
    for loop in col.data:
        loop.color_srgb = (*rgb, 1)
    groups[group].append(obj)


def mesh(vertices, faces, color, group='body'):
    data = bpy.data.meshes.new(group)
    data.from_pydata([xyz(v) for v in vertices], [], faces)
    data.update()
    obj = bpy.data.objects.new(group, data)
    bpy.context.collection.objects.link(obj)
    finish(obj, color, group)


def box(x, y, z, color, group='body'):
    verts = [(a,b,c) for c in z for b in y for a in x]
    mesh(verts, [(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)], color, group)


def rod(a, b, radius, color, group='body', sides=16):
    start, end = xyz(a), xyz(b)
    delta = end - start
    bpy.ops.mesh.primitive_cylinder_add(vertices=sides, radius=radius, depth=delta.length, location=(start+end)/2)
    obj = bpy.context.object
    obj.rotation_euler = delta.to_track_quat('Z', 'Y').to_euler()
    finish(obj, color, group)


def shell(levels, color, start):
    # Rings trace a flat rear face, long flanks and a rounded prow in plan.
    verts = []
    for y, half, tip in levels:
        ring = [(-half, y, start), (half, y, start)]
        for i in range(17):
            angle = math.pi * i / 16
            ring.append((half * math.cos(angle), y, tip - .60 + .60 * math.sin(angle)))
        verts.extend(ring)
    n = len(verts) // len(levels)
    faces = [tuple(range(n)), tuple(reversed(range(len(verts)-n,len(verts))))]
    for j in range(len(levels)-1):
        for i in range(n):
            k = (i+1) % n
            faces.append((j*n+i,(j+1)*n+i,(j+1)*n+k,j*n+k))
    mesh(verts, faces, color)


# A's footplate, headstocks and buffers. The lower skirt clears the cab steps.
box((-.5,.5),(.375,1.19),(-frame+.10,frame-.10),dark)
box((-width,width),(1.175,floor-.02),(-frame,frame),dark)
for sign in (-1,1):
    end = frame * sign
    box((-width,width),(.45*s,.8*s),sorted((end-sign*.12*s,end+sign*.08*s)),red)
    for x in (-.55*s,.55*s):
        rod((x,.62*s,end),(x,.62*s,end+sign*.24*s),.09*s,dark)
        rod((x,.62*s,end+sign*.22*s),(x,.62*s,end+sign*.27*s),.13*s,dark)
box((-inner,inner),(floor-.05,floor),(back,back+length),dark)
for sign in (-1,1):
    side = sorted((sign*inner,sign*hx))
    box(side,(floor-.02,roof),(back,door0),red)
    box(side,(door_top,roof),(door0,door1),red)
    box(side,(floor-.02,roof),(door1,back+length),red)
    step = (cab['haltDeck']+floor)/2
    box(sorted((sign*(hx-.1),sign*(hx+.2))),(step-.04,step+.03),(door0+.1,door1-.1),dark)
    # Two rounded pressed wheel covers, below the step at the cab door.
    axle = base['wheels']['z'][1]*s + shift
    for z in (-axle, axle):
        verts = []
        for x in (sign*.87, sign*1.015):
            for i in range(15):
                angle = math.pi*i/14
                verts.append((x,.60+.55*math.sin(angle),z+.78*math.cos(angle)))
        faces = [tuple(reversed(range(15))), tuple(range(15,30))]
        faces.extend((i,(i+1)%15,(i+1)%15+15,i+15) for i in range(15))
        mesh(verts, faces if sign < 0 else [f[::-1] for f in faces], red)
box((-inner,inner),(floor,roof),(back,back+wall),red)
# Window cut into the one door, mirrored by its viewer/consumer.
dx = (hx-.05,hx-.01)
for lo,hi in ((door0+.005,door0+.25),(door1-.25,door1-.005)):
    box(dx,(floor,door_top-.01),(lo,hi),red,'door')
for lo,hi in ((floor,door_top-.65),(door_top-.20,door_top-.01)):
    box(dx,(lo,hi),(door0+.25,door1-.25),red,'door')
seat_x, seat_z = -(inner-.58/2-.10), back+length-.60
top = floor+base['stool']['seat']
for lo,hi,r,c in ((floor-.02,floor+.03,.17,dark),(floor+.03,top-.06,.045,dark),
                  (floor+base['stool']['footrest']-.02,floor+base['stool']['footrest'],.15,dark),
                  (top-.06,top,.20,'a9794c')):
    rod((seat_x,lo,seat_z),(seat_x,hi,seat_z),r,c,'stool')

tip = frame + spec['noseOverhang']
front = back+length
shell([(1.14,.93,tip-.09),(1.34,.98,tip),(1.91,.98,tip-.02)],red,front)
shell([(1.91,.98,tip-.02),(2.08,.98,tip-.045)],ivory,front)
shell([(2.08,.98,tip-.045),(2.17,.97,tip-.07)],red,front)
# Dark cheeks leave a wide forward sightline between them.
for sign in (-1,1):
    side = [(sign*.97,2.17,front),(sign*.97,2.17,tip-.67),
            (sign*.967,roof,tip-.94),(sign*.967,roof,front)]
    mesh(side, [(0,3,2,1) if sign > 0 else (0,1,2,3)], glass)
    rod((sign*.78,2.16,tip-.32),(sign*.72,roof,tip-.53),.052,glass)
shell([(roof,.967,tip-.34),(roof+.085,.94,tip-.40),(roof+.17,.84,tip-.51),
       (roof+.19,.73,tip-.60)],red,back-.018)

# Exterior-only windscreen. Backface culling leaves the seated forward view open.
pane = []
for i in range(17):
    angle = math.pi*i/16
    for y,half,nose in ((2.17,.97,tip-.07),(roof,.967,tip-.34)):
        pane.append((half*math.cos(angle),y,nose-.60+.60*math.sin(angle)))
mesh(pane, [(2*i,2*i+1,2*i+3,2*i+2) for i in range(16)], glass)

for x in (-.51,.51):
    rod((x,1.65,tip-.22),(x,1.65,tip+.005),.17,dark)
    rod((x,1.65,tip-.002),(x,1.65,tip+.028),.137,ivory)
for sign in (-1,1):
    for lo, hi in ((back,door0),(door1,front)):
        box(sorted((sign*hx,sign*(hx+.007))),(1.91,2.08),(lo,hi),ivory)
box((hx-.009,hx-.003),(1.91,2.08),(door0+.01,door1-.01),ivory,'door')
y = roof+.19
for x in (-.25,.25):
    rod((x,y,-.51),(x,y+.09,-.51),.085,dark)
    points = [(x,y+.09,-.51),(x,y+.21,.07),(x,y+.33,-.51),(x,y+.21,-1.09)]
    for i,p in enumerate(points):
        rod(p,points[(i+1)%4],.035,dark,sides=8)
rod((-.35,y+.33,-.51),(.35,y+.33,-.51),.041,dark)

for name, parts in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for obj in parts:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    obj = bpy.context.object
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    obj.name = 'engine_'+name
bpy.ops.export_scene.gltf(filepath=sys.argv[sys.argv.index('--')+1],export_format='GLB',export_yup=True,
                          export_materials='NONE',export_vertex_color='ACTIVE',export_animations=False)
