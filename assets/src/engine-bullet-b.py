"""Original Boogle power car. Game metres (x across, y up, z ahead) -> Blender (x,-z,y)."""
import bpy
import json
import math
import sys
from pathlib import Path
from mathutils import Vector

base = Path(__file__)
spec = json.loads(base.with_suffix('.json').read_text(encoding='utf-8-sig'))
body, stripe = spec['paintRegions']['body'], spec['paintRegions']['stripe']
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


form = spec['form']
rear, tip = spec['rear'], spec['tip']
ivory, liner = 'f6ead8', '3d4850'
angles = [0,9,20,32,46,55,64,73,82,87,91,101,112,124,140,159,180]
half = len(angles)-1
count = half*2

def ease(t):
    t=max(0,min(1,t))
    return t*t*t*(10+t*(-15+6*t))

def shape(z, angle):
    """Polar sampling of a superellipse avoids clustering vertices near its axes."""
    t=max(0,min(1,(z-spec['noseStart'])/(tip-spec['noseStart'])))
    u=max(0,min(1,t/form['heightFallEnd']))
    top=spec['carriageTop']-1.74*u*u*(3-2*u)-.15*ease((t-.72)/.28)
    bottom=.18+.38*ease((t-.38)/.62)
    width=spec['halfWidth']-.47*ease(t/.62)
    width+=form['cheekGain']*math.exp(-((t-form['cheekCentre'])/form['cheekWidth'])**2)
    # Elliptical tip finish; a small end plane closes the last complete ring.
    cap=max(0,(t-.77)/.23)
    width*=math.sqrt(max(.012,1-.988*cap*cap))
    centre=(top+bottom)/2
    radius=(top-bottom)/2 * math.sqrt(max(.07,1-.93*cap*cap))
    power=form['bodyExponent']+(form['tipExponent']-form['bodyExponent'])*ease(t/.80)
    sx,cy=math.sin(angle),math.cos(angle)
    r=(abs(sx)**power+abs(cy)**power)**(-1/power)
    return Vector((width*r*sx,centre+radius*r*cy,z))

def pane_width(z):
    # A rounded rear shoulder and narrowing leading end, in angular degrees.
    u=(z+.30)/2.50
    return 47*math.sqrt(max(0,4*u*(1-u)))*(1.13-.35*u)
    
def blender(v): return (v.x,-v.z,v.y)
def linear_rgb(c): return tuple(linear(c[i:i+2]) for i in (0,2,4))

# The master grid has the same 32 samples on every regularly spaced ring.
# Normals come from the underlying surface, independent of colour / pane boundaries.
samples, cells = {}, {}
distance = {}
def split_pane(quad):
    # Clip glazing against the existing ring edges. Crossing points inherit
    # the position and normal of that edge; no ring moves to meet the glass.
    outside,inside=[],[]
    for a,b in zip(quad,quad[1:]+quad[:1]):
        da,db=distance[a],distance[b]
        (outside if da>0 else inside).append(a)
        if (da>0)==(db>0): continue
        key=('edge',min(a,b),max(a,b))
        if key not in samples:
            t=da/(da-db)
            pa,na=samples[a]; pb,nb=samples[b]
            samples[key]=(pa.lerp(pb,t),na.lerp(nb,t).normalized())
        inside.append(key)
        outside.append(key)
    return [(keys,name,c) for keys,name,c in [(inside,'canopy',glass),(outside,'shell',body)] if len(keys)>=3]

for j in range(spec['intervals']+1):
    z=rear+(tip-rear)*j/spec['intervals']
    for k in range(count):
        sign=1 if k<=half else -1
        a=math.radians(sign*angles[min(k,count-k)])
        p=shape(z,a)
        tangent=shape(z,a+.0001)-shape(z,a-.0001)
        dz=shape(z+.0001,a)-shape(z-.0001,a)
        n=dz.cross(tangent).normalized()
        samples[j,k]=(p,n)
        distance[j,k]=abs(math.degrees(a))-(pane_width(z) if -.2999 < z < 2.1999 else -1.0)
    if j==0: continue
    middle=z-(tip-rear)/spec['intervals']/2
    for k in range(count):
        u=min(k,count-k-1)
        panel='shell'
        color=body if u<9 else stripe if u==9 else ivory if u<13 else iron
        door=spec['door'][0]<middle<spec['door'][1] and 5<=u<13
        if door: panel='door_right' if k<half else 'door_left'
        if middle<-1.30 and 5<=u<8:
            # One belt of smoked glazing; a narrow darker post every metre.
            if door: color=glass if u>=6 else body
            elif j%4: panel,color='canopy',glass
            else: color='2e4953'
        if door and u==8 and abs(middle-spec['door'][1])<.26: color=iron
        quad=[(j-1,k),(j,k),(j,(k+1)%count),(j-1,(k+1)%count)]
        if -.30<middle<2.20 and u<5:
            for keys,panel,c in split_pane(quad):
                cells.setdefault(panel,[]).append((keys,c))
        else:
            cells.setdefault(panel,[]).append((quad,color))

def build_skin(name,faces):
    vertices,quads,colors,normals=[],[],[],[]
    ids={}
    perimeter={}
    def index(key,inside):
        pair=(key,inside)
        if pair not in ids:
            p,n=samples[key]
            inset=.004 if name=='canopy' else .004 if name.startswith('door') else 0
            ids[pair]=len(vertices)
            v=p-n*(inset+(.020 if inside else 0))
            if inside and key[0] in (0,spec['intervals']):
                v.z=p.z+(.020 if key[0]==0 else -.020)
            vertices.append(blender(v))
        return ids[pair]
    for keys,c in faces:
        for inside in (False,True):
            corners=list(reversed(keys)) if inside else keys
            quads.append([index(key,inside) for key in corners])
            colors.append(c if not inside or name=='canopy' else liner)
            if keys[0][0] in (0,spec['intervals']) and all(key[0]==keys[0][0] for key in keys):
                sign=1 if keys[0][0]==spec['intervals'] else -1
                normals.extend([(0,sign if inside else -sign,0)]*len(corners))
            else:
                normals.extend(blender(samples[key][1]*(-1 if inside else 1)) for key in corners)
        for a,b in zip(keys,keys[1:]+keys[:1]):
            if (b,a) in perimeter: del perimeter[b,a]
            else: perimeter[a,b]=True
    for a,b in perimeter:
        quads.append([index(b,False),index(a,False),index(a,True),index(b,True)])
        colors.append(iron if name=='canopy' else liner)
        normals.extend([(0,0,0)]*4)
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],quads)
    mesh.update()
    attr=mesh.color_attributes.new(name='Col',type='FLOAT_COLOR',domain='CORNER')
    for poly,c in zip(mesh.polygons,colors):
        poly.use_smooth=True
        for i in poly.loop_indices: attr.data[i].color=(*linear_rgb(c),1)
    mesh.normals_split_custom_set(normals)
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)

# Planar end faces share the complete end ring. No nested end plug
# runs parallel to the skin or asks the last nose ring to collapse to a point.
for j in (0,spec['intervals']):
    # Close the end in transverse strips. On the square carriage end,
    # a tessellated n-gon would collapse its nearly collinear side vertices.
    for k in range(half):
        corners=[k,k+1,(count-k-1)%count,(count-k)%count]
        cap=[(j,i) for i in dict.fromkeys(corners)]
        if j==spec['intervals']: cap.reverse()
        cells['shell'].append((cap,body if j else iron))
for name, faces in cells.items(): build_skin(name,faces)
# Flush almond lamps follow the cheek on the real surface. Two nested leaves
# give the warm glass a dark bezel in each livery.
def cheek_lamp(side,z0,length,spread,lift,color):
    outline=[(-1,0),(-.55,.76),(.12,1),(.72,.64),(1,0),(.54,-.7),(-.14,-1),(-.72,-.57)]
    rows=[]
    for offset in (lift-.008,lift):
        row=[]
        for u,v in outline:
            z=z0+u*length
            angle=side*math.radians(63+u*7+v*spread)
            pt=shape(z,angle)
            n=(shape(z+.001,angle)-shape(z-.001,angle)).cross(
                shape(z,angle+.001)-shape(z,angle-.001)).normalized()
            row.append(tuple(pt+n*offset))
        rows.append(row)
    solid(rows,[color])
for side in (-1,1):
    cheek_lamp(side,3.18,.68,10,.030,iron)
    cheek_lamp(side,3.18,.54,5.6,.046,lamp)
# Floor, driver's seat and rear crew bench inside the actual shell.
floor=spec['floor']
box(-.95,.95,floor-.08,floor,rear+.08,1.08,iron)
for x,y,z in [spec['seat'],(.44,1.24,-4.65)]:
    box(x-.22,x+.22,floor,y-.1,z-.17,z+.17,iron)
    box(x-.28,x+.28,y-.1,y,z-.28,z+.28,'687785')
    box(x-.28,x+.28,y-.005,y+.48,z-.29,z-.20,'435769')
box(-.64,.64,1.24,1.42,1.20,1.40,iron)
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
