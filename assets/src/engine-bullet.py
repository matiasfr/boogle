"""Original Boogle power car. Game metres (x across, y up, z ahead) -> Blender (x,-z,y)."""
import bpy
import json
import math
import sys
from pathlib import Path

base = Path(__file__)
a = json.loads(base.with_name('engine.json').read_text())
spec = json.loads(base.with_suffix('.json').read_text())
cab = a['cab']
s = a['scale']
floor = cab['floor'] * s + .02
roof = floor + cab['fits'] + cab['headroom']
length = max((cab['zFront'] - cab['zBack']) * s, cab['door'] + cab['ahead'] + cab['post'])
shift = (length - (cab['zFront'] - cab['zBack']) * s) / 2
front = a['frame']['hz'] * s + shift
tip = front + spec['noseOverhang']
cf = cab['zFront'] * s + shift
cb = cf - length
door0 = cb + cab['post']
door1 = door0 + cab['door']
door_top = min(roof - .12, floor + cab['fits'] + cab['doorHead'])
hx = cab['hxIn'] + cab['wall']
red, iron, glass, cream = 'e8392a', '252a32', '22303d', spec['accent']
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

def prow(y,w,rear,end,rounding):
    # Rounded leading half-ellipse. The flanks remain straight alongside the cockpit.
    return [(-w,y,rear)]+[(w*math.sin(i*math.pi/8),y,end-rounding+rounding*math.cos(i*math.pi/8)) for i in range(-4,5)]+[(w,y,rear)]

def disk(axis,center,r0,r1,extent,c):
    x,y,z = center
    def point(i,t,r):
        u,v = r*math.cos(i*math.tau/16),r*math.sin(i*math.tau/16)
        return (x+u,y+v,z+t) if axis=='z' else (x+u,y+t,z+v)
    solid([[point(i,t,r) for i in range(16)] for t,r in [(0,r0),(extent,r1)]],[c])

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

w = a['frame']['hx'] * s
# The skirt is pinched in at rail level, then rolls out to a broad shoulder.
solid([prow(.25,.80,-front+.08,tip-.32,.45),prow(.51,w,-front,tip-.08,.50),
       prow(1.04,w,-front,tip,.52),prow(floor,w-.01,-front,tip-.025,.54)], [iron,iron,red])
for sign in (-1,1):
    for x in (-.55*s,.55*s):
        disk('z',(x,.62*s,sign*front),.1,.1,sign*.23,iron)
        disk('z',(x,.62*s,sign*(front+.22)),.15,.15,sign*(.27*s-.22),iron)

# A half-ellipse at each waterline carries the tip back toward the windscreen.
solid([prow(y,ww,cf-.025,e,d) for y,ww,e,d in [
    (floor-.025,.991,tip-.028,.54),(1.48,.982,tip-.06,.58),
    (1.59,.977,tip-.10,.60),(1.79,.96,tip-.26,.68),
    (2.03,.93,1.45,.72),(2.30,.91,.89,.66)]],[red,cream,red,red,red])
disk('z',(0,1.52,tip-.165),.149,.122,.141,cream)
# Open wraparound windshield: dark sill and header trace the same curved brow.
solid([prow(2.296,.915,cf-.03,.898,.66),prow(2.49,.902,cf-.03,.76,.63)],[glass])
solid([prow(roof-.22,.905,cb-.035,.44,.59),prow(roof+.025,.97,cb-.08,.38,.59),
       prow(roof+.115,.90,cb-.045,.28,.55)],[glass,red])
for side in (-1,1):
    x = side*(hx-cab['wall']/2)
    for z0,z1 in [(cb,door0),(door1,cf)]:
        box(x-.03,x+.03,floor,roof,z0,z1,red)
    box(x-.03,x+.03,door_top,roof,door0,door1,red)
    step=(floor+cab['haltDeck'])/2
    box(side*hx-.17,side*hx+.17,step-.045,step+.025,door0+.1,door1-.1,iron)
    # Slim angled corner pillars leave the centre and side sightlines open.
    solid([[(side*(r+dx),y,z+dz) for dx,dz in [(-.035,-.045),(.035,-.045),(.035,.045),(-.035,.045)]]
           for r,y,z in [(.83,2.46,.42),(.81,roof-.04,-.035)]],[glass])
box(-hx+.03,hx-.03,floor+.009,roof-.008,cb+.009,cb+cab['wall'],red)
box(-.54,.54,roof-.70,roof-.16,cb-.012,cb+.005,glass)
node('engine_body')

x = hx-.027
def panel(y0,y1,z0,z1,c):
    box(x-.02,x+.02,y0+.0015,y1-.0015,z0,z1,c)
lo,hi=door0+.009,door1-.009
panel(floor,1.48,lo,hi,red)
panel(1.48,1.59,lo,hi,cream)
panel(1.59,2.49,lo,hi,red)
panel(2.49,door_top-.19,lo,lo+.16,red)
panel(2.49,door_top-.19,hi-.16,hi,red)
panel(door_top-.19,door_top-.012,lo,hi,red)
node('engine_door')
x=-(cab['hxIn']-.58/2-.1)
z=cf-.6
seat=floor+a['stool']['seat']
disk('y',(x,floor-.01,z),.17,.14,.055,iron)
disk('y',(x,floor+.036,z),.047,.047,seat-floor-.08,iron)
disk('y',(x,floor+a['stool']['footrest']-.02,z),.16,.16,.035,iron)
disk('y',(x,seat-.066,z),.21,.20,.066,'a9794c')
node('engine_stool')
bpy.ops.export_scene.gltf(filepath=sys.argv[-1],export_format='GLB',export_yup=True,
    export_materials='NONE',export_vertex_color='ACTIVE',export_animations=False)

