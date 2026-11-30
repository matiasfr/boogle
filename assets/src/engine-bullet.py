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


# Each section describes half of a rounded transverse section, keel to crown.
# Running the longitudinal lines into a narrow, rising tip creates the spoon bill.
profile = [(0,0),(.72,0),(.92,.07),(.988,.198),(1,.277),(1,.335),
           (.998,.49),(.991,.55),(.97,.80),(.92,.88),(.83,.935),
           (.67,.975),(.43,.994),(0,1)]
stations = spec['sections']
patches = {}
def vertex(st, band, sign, edge=None):
    z,w,h = st
    bottom = .20 + .49 * max(0,(z-2)/2.82)**1.8
    # Move the glazing seam continuously up the crown at each end of the canopy.
    if edge is None: edge = seam(z)
    u = band
    if band >= 6:
        u = 6+(band-6)*(edge-6)/2 if band <= 8 else edge+(band-8)*(13-edge)/5
    k = min(12,int(u))
    t = u-k
    x,v = (profile[k][n]*(1-t)+profile[k+1][n]*t for n in (0,1))
    return (sign*w*x,bottom+(h-bottom)*v,z)

def seam(z):
    return {-0.65:12.3,-0.25:10.25,0.12:8.55,0.55:7.65,0.96:7.25,
            1.34:7.25,1.69:7.55,2.02:8.3,2.36:12.35}.get(z,8.)
for j,(a,b) in enumerate(zip(stations, stations[1:])):
    z=(a[0]+b[0])/2
    for sign in (-1,1):
        for k in range(len(profile)-1):
            c = iron if k < 3 else stripe if k == 4 else body
            part = 'shell'
            if spec['door'][0] < z < spec['door'][1] and 3 <= k <= 8:
                part = 'door_right' if sign==1 else 'door_left'
                if k in (7,8): c=glass
            # The canopy starts along the crown, wraps down the shoulders,
            # then closes over the middle of the nose at its forward point.
            if -.65 < z < 2.36 and k >= 8: part,c='canopy',glass
            if -4.16 < z < -3.12 and k in (7,8): part,c='canopy',glass
            if 2.78 < z < 3.68 and k == 9: c=lamp
            # Resample where the boundary sweeps across the shoulder. Intermediate
            # vertices lie on the section curve, preventing a twisted diagonal facet.
            count=4 if seam(a[0]) != seam(b[0]) else 1
            for i in range(count):
                rows=[]
                for t in (i/count,(i+1)/count):
                    station=[aa+(bb-aa)*t for aa,bb in zip(a,b)]
                    edge=seam(a[0])*(1-t)+seam(b[0])*t
                    rows.append([vertex(station,u,sign,edge) for u in (k,k+1)])
                pts=[rows[0][0],rows[1][0],rows[1][1],rows[0][1]]
                if sign==1: pts.reverse()
                patches.setdefault(part,[]).append((pts,c))

# Closed tail and tip in the shell, kept off the separate door and canopy.
for station in (stations[0],stations[-1]):
    pts=[vertex(station,k,1) for k in range(len(profile))]+[
         vertex(station,k,-1) for k in range(len(profile)-2,0,-1)]
    if station is stations[0]: pts.reverse()
    centre=(0,sum(p[1] for p in pts)/len(pts),station[0])
    for i,pt in enumerate(pts):
        patches['shell'].append(([pt,pts[(i+1)%len(pts)],centre],body))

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
        poly.use_smooth=len(poly.vertices)==4
        rgb=tuple(linear(c[i:i+2]) for i in (0,2,4))
        for i in poly.loop_indices: attr.data[i].color=(*rgb,1)
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    # A shallow shell thickness gives the open doorway a visible return.
    mod=obj.modifiers.new('Skin thickness','SOLIDIFY')
    mod.thickness=.012
    mod.offset=-1
    return obj

for name,polys in patches.items(): skin(name,polys)

# Floor, driver's seat and rear crew bench inside the actual shell.
floor=spec['floor']
box(-1.15,1.15,floor-.09,floor,-4.42,1.82,iron)
for x,y,z in [spec['seat'],(.44,1.27,-3.44)]:
    box(x-.22,x+.22,floor,y-.1,z-.17,z+.17,iron)
    box(x-.28,x+.28,y-.1,y,z-.28,z+.28,'687785')
    box(x-.28,x+.28,y-.005,y+.48,z-.29,z-.20,'435769')
box(-.8,.8,1.32,1.52,1.39,1.66,iron)
_,y,z=spec['rearCoupling']
box(-.11,.11,y-.10,y+.10,z,-4.60,iron)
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
