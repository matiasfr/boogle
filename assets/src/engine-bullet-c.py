"""European express C. Rail metres (+Z ahead, +Y up) become Blender (x,-z,y)."""
import bpy
import json
import math
import sys
from collections import defaultdict
from pathlib import Path
from mathutils import Vector

s = json.loads(Path(__file__).with_suffix('.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
body, stripe = s['paintRegions'].values()
skirt, band, glass = '35434a','202e38','334a5a'
groups = defaultdict(list)
rear, tip = s['rear'], s['tip']
door0, door1 = s['door']
pi = math.pi

def surface(z,a):
    # Rounded rectangle at the tail, egg section near the tip. One smooth
    # cosine rise controls the hood; the width stays full longer than the roof.
    t = max(0,min(1,(z-s['noseStart'])/(tip-s['noseStart'])))
    roundoff = math.sqrt(max(.0035,1-t**4))
    width = s['halfWidth'] * roundoff * (1-.29*t*t)
    ease = t*t*(3-2*t)
    waist = 1.48-.38*ease
    high = (s['roof']-waist)*(1-.82*ease)*roundoff
    low = (waist-s['sill'])*(1-.47*ease)*roundoff
    power = .54+.38*ease
    def signed(v): return math.copysign(abs(v)**power,v)
    return Vector((width*signed(math.sin(a)),-z,
                   waist+(high if math.cos(a)>0 else low)*signed(math.cos(a))))

def point(z,a):
    dz = surface(min(tip,z+.001),a)-surface(max(rear,z-.001),a)
    da = surface(z,a+.001)-surface(z,a-.001)
    n = dz.cross(da).normalized()
    return surface(z,a),n,z,a

def mix(p,q,t):
    return tuple(v+(w-v)*t for v,w in zip(p,q))

def cut(poly,fn):
    if all(fn(p)>=0 for p in poly): return poly,[]
    if all(fn(p)<=0 for p in poly): return [],poly
    inside,outside=[],[]
    for p,q in zip(poly,poly[1:]+poly[:1]):
        a,b=fn(p),fn(q)
        if a>=0: inside.append(p)
        if a<=0: outside.append(p)
        if a*b<0:
            m=mix(p,q,a/(a-b))
            inside.append(m)
            outside.append(m)
    return inside,outside

def emit(name,poly,color):
    if len(poly)>=3: groups[name].append((poly,color))

def window(p):
    z,a=p[2],abs(p[3])
    # The swept upper rim turns tangentially into the straight cant rail.
    rim=1.10*(1-math.exp(-max(0,1.65-z)*1.8))**.5
    upper = a-rim+max(0,z-1.65)
    return min(upper,1.48-a,3.03-.32*a*a-z)

def decorate(poly,name,fields):
    for test,part,color in fields:
        selected,poly=cut(poly,test)
        emit(part,selected,color)
        if not poly: return
    emit(name,poly,body)

# Equal-count cross sections. Axial pitch is 0.25 m except the final tip
# and the closely spaced closure rings at the coupling hatch.
zs=sorted(set([rear+i*.25 for i in range(45)]+[5.62,5.68,5.71,tip]))
angles=[i*pi/32 for i in range(33)]
for z0,z1 in zip(zs,zs[1:]):
    z=(z0+z1)/2
    for a,b in zip(angles,angles[1:]):
        for side in (-1,1):
            poly=[point(z0,side*a),point(z1,side*a),point(z1,side*b),point(z0,side*b)]
            if side<0: poly.reverse()
            door=door0<z<door1 and a>=pi*8/32 and b<=pi*23/32
            name=('door_right' if side==1 else 'door_left') if door else 'shell'
            jamb=(lambda p:.022-min(p[2]-door0,door1-p[2])) if door else (lambda p:-1)
            decorate(poly,name,[
                (jamb,name,skirt),
                (window,name if door else 'canopy',glass),
                (lambda p:abs(p[3])-1.95,name,skirt),
                (lambda p:min(abs(p[3])-1.66,1.78-abs(p[3]),5.52-p[2]),name,stripe),
                (lambda p:min(p[2]-5.40,5.425-p[2]),name,'637079')])
# Nested curved enamel lenses. Each strip follows the hood normals.
for side in (-1,1):
    for lift,color,size in [(.010,band,1),(.018,'fff1bd',.69)]:
        rows=[]
        for i in range(13):
            u=(i-6)/6
            breadth=.105*math.sqrt(max(.045,1-u*u))*size
            z=4.00+.48*u*size
            a=1.04-.22*u*size
            row=[]
            for angle in (a-breadth,a+breadth):
                pos,n,_,_=point(z,side*angle)
                row.append((pos+n*lift,n,z,side*angle))
            rows.append(row)
        for r,q in zip(rows,rows[1:]):
            poly=[r[0],q[0],q[1],r[1]]
            emit('shell',poly if side>0 else poly[::-1],color)
for z,direction in [(rear,1),(tip,-1)]:
    ring=[point(z,i*pi/32) for i in range(-32,32)]
    if direction==-1: ring.reverse()
    n=Vector((0,direction,0))
    emit('shell',[(p,n,z,a) for p,_,z,a in ring],body)

def rgb(code):
    def lin(x): return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4
    return [lin(int(code[i:i+2],16)/255) for i in (0,2,4)]+[1]

for name,patches in groups.items():
    verts,faces,normals,colors=[],[],[],[]
    for poly,col in patches:
        faces.append(list(range(len(verts),len(verts)+len(poly))))
        for pos,n,*_ in poly:
            verts.append(pos); normals.append(n.normalized()); colors.append(rgb(col))
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    attr=mesh.color_attributes.new(name='Col',type='FLOAT_COLOR',domain='POINT')
    for i,c in enumerate(colors): attr.data[i].color=c
    for face in mesh.polygons: face.use_smooth=True
    mesh.normals_split_custom_set_from_vertices(normals)
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)

# A real clear floor between the sliding crew doors and the centred driving seat.
parts=[]
def finish(c):
    o=bpy.context.object
    attr=o.data.color_attributes.new(name='Col',type='FLOAT_COLOR',domain='POINT')
    for v in attr.data: v.color=rgb(c)
    parts.append(o)
def box(x,y,z,w,h,l,c):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y))
    o=bpy.context.object
    o.dimensions=(w,l,h)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    finish(c)
def join(name,pivot):
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active=parts[0]
    bpy.ops.object.join()
    bpy.context.object.name=name
    bpy.context.scene.cursor.location=pivot
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    parts.clear()
box(0,s['floor']-.05,-.4,2.15,.10,5.7,'424e54')
x,y,z=s['seat']
box(x,1,z,.32,.42,.31,skirt)
box(x,y-.06,z,.58,.12,.59,'a66041')
box(x,y+.21,z-.26,.55,.46,.10,'91563a')
box(0,1.46,2.04,1.25,.22,.30,band)
box(0,.52,(rear+s['rearCoupling'][2])/2,.28,.17,rear-s['rearCoupling'][2],skirt)
join('interior',(0,0,0))
for i,pivot in enumerate(s['bogies']):
    box(0,.38,pivot,.83,.28,1.48,skirt)
    for side in (-1,1):
        for dz in (-.53,.53):
            bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=.36,depth=.145,
                rotation=(0,pi/2,0),location=(side*.50,-pivot-dz,.36))
            finish('263038')
    join('bogie_'+str(i),(0,-pivot,.36))
bpy.ops.export_scene.gltf(filepath=sys.argv[-1],export_format='GLB',export_yup=True,
    export_apply=True,export_materials='NONE',export_vertex_color='ACTIVE',export_animations=False)

