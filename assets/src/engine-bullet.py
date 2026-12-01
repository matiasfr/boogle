"""Original Boogle power car. Game metres (x across, y up, z ahead) -> Blender (x,-z,y)."""
import bpy
import json
import math
import sys
from pathlib import Path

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

def finish_node(name):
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


# The side elevation supplies the height of each major break. Across the crown a wide
# centre panel meets two inclined cheeks at 63% of half width. This hard edge is
# continuous from the tip to the brow. The two quarter panes follow that same line.
patches = {}
rear = spec['carriageRear']
door0,door1=spec['door']
copper='bc7649'
skirt='34414d'
glass='40627b'
frame='222f3c'
def row(z, band=1.32):
    return [z,1.25,2.98,.17,.74,band]

window_edges=[rear+.12+i*(door0-rear-.16)/7 for i in range(8)]
stations=[row(rear,1.55)]
stations.extend(row(z,1.55 if z<=window_edges[1] else 1.32) for z in window_edges)
stations.extend([row(door0),row(door1),*spec['nosePanels']])

def section(st,side):
    z,w,h,base,sk,band=st
    # At the front the copper stripe and band both taper to practically zero.
    edge=min(.075,(h-band)*.15,(band-sk)*.30)
    lower=band+edge
    room=h-lower
    hood=max(0,min(1,(z-1.48)/1.8))
    window_base=1.72 if z<=spec['nosePanels'][0][0] else lower+room*.20
    window_head=2.53 if z<=spec['nosePanels'][0][0] else lower+room*(.75-.37*hood)
    profile=[(0,base),(.78*w,base),(.94*w,base+(sk-base)*.23),(w,sk),
        (w,band),(w,lower),(w,window_base),(.984*w,window_head),
        ((.93+.015*hood)*w,lower+room*(.87-.42*hood)),((.70-.22*hood)*w,h-(.012+.075*hood)*room),(0,h)]
    # A swept wrap: front glass's side corners terminate behind the centre sill.
    sill = z == spec['nosePanels'][2][0]
    sweep = .69 if sill else .22 if z == spec['nosePanels'][1][0] else 0
    points = []
    for k,(x,y) in enumerate(profile):
        offset = -sweep*(x/w)**2
        if sill and k>=7:
            # Continue the hood pitch under the glass as the centre of its
            # sill bows forward and the outboard ends return around the cab.
            offset += .43*(1-(x/w)**2)
            y -= .38*offset
        points.append((side*x,y,z+offset))
    return points

def face(name,points,color):
    patches.setdefault(name,[]).append((points,color))

def mapped(quad,u,v):
    a,b,c,d=quad
    return tuple((1-v)*((1-u)*i+u*j)+v*((1-u)*l+u*k) for i,j,k,l in zip(a,b,c,d))

def surround(node,outer,inner,color):
    for i in range(4):
        j=(i+1)%4
        if outer[i]!=inner[i] or outer[j]!=inner[j]:
            poly=list(dict.fromkeys([outer[i],outer[j],inner[j],inner[i]]))
            if len(poly)>=3:
                from mathutils import Vector
                if any((Vector(poly[j])-Vector(poly[0])).cross(Vector(poly[j+1])-Vector(poly[0])).length>1e-8
                       for j in range(1,len(poly)-1)):
                    face(node,poly,color)

def inset(quad,node,uv,outer_color,border,fill_node,fill_color):
    ring=[mapped(quad,u,v) for u,v in uv]
    surround(node,quad,ring,outer_color)
    center=[mapped(ring,u,v) for u,v in border]
    surround(node,ring,center,frame)
    face(fill_node,center,fill_color)

rect=lambda x,y:[(x,y),(1-x,y),(1-x,1-y),(x,1-y)]
for a,b in zip(stations,stations[1:]):
    door=a[0]==door0
    bay=a[0] in window_edges[:-1]
    for side in (-1,1):
        p,q=section(a,side),section(b,side)
        for k in range(10):
            quad=[p[k],q[k],q[k+1],p[k+1]]
            node='shell'
            color=skirt if k<3 else stripe if k==3 else copper if k==4 else body
            if k==8 and a[0]>=spec['nosePanels'][0][0]: color=spec['paintRegions']['bodyFacet']
            if door and 3<=k<=7:
                node='door_right' if side==1 else 'door_left'
                # The inset door is white down to its sill, as in the owner's concept.
                x=.042
                inner=[mapped(quad,u,v) for u,v in [(x,0),(1-x,0),(1-x,1),(x,1)]]
                surround(node,quad,inner,frame)
                quad=inner
                color=body
            if (door or bay) and k==6:
                inset(quad,node,rect(.095,.055),body,rect(.065,.066),node if door else 'shell',glass)
            elif door and k in (3,7):
                t=.07 if k==3 else .62
                v=t if k==3 else 1-t
                bottom=[quad[0],quad[1],mapped(quad,1,v),mapped(quad,0,v)]
                top=[bottom[3],bottom[2],quad[2],quad[3]]
                face(node,bottom,frame if k==3 else body)
                face(node,top,body if k==3 else frame)
            elif a[0]==spec['nosePanels'][1][0] and k>=7:
                # The brow and sill sweep continuously round the cab. Cut both
                # into the cheek surfaces so the glass sits flush with the nose.
                sill={7:(.32,.51),8:(.51,.90),9:(.90,.97)}
                lead0,lead1=sill[k]
                outer=[mapped(quad,u,v) for u,v in [(0,0),(lead0,0),(lead1,1),(0,1)]]
                surround(node,quad,outer,body)
                v0=.13 if k==7 else .035 if k==9 else 0
                v1=.92 if k==8 else 1
                inner=[mapped(outer,u,v) for u,v in [(.04,v0),(.95,v0),(.95,v1),(.04,v1)]]
                surround(node,outer,inner,frame)
                face('canopy',inner,glass)
            elif a[0] in (4.0,5.08) and k==8:
                # The lens crosses the panel break where the tip turns inward.
                # Split the surround and glass at that edge to keep both flush.
                aft = a[0]==4.0
                outline = ([(.52,.19),(1,.22),(1,.71),(.32,.67)] if aft else
                           [(0,.22),(.75,.27),(.39,.74),(0,.71)])
                ring=[mapped(quad,u,v) for u,v in outline]
                surround(node,quad,ring,color)
                start,end=(.12,1) if aft else (0,.84)
                lens=[mapped(ring,u,v) for u,v in [(start,.17),(end,.17),(end,.83),(start,.83)]]
                surround(node,ring,lens,frame)
                face(node,lens,'fff1c9')
            else: face(node,quad,color)

# Right and left strips run in opposite order around the body.
for polys in patches.values():
    for pts,_ in polys:
        if sum(p[0] for p in pts)>0: pts.reverse()
for j,station in enumerate([stations[0],stations[-1]]):
    left,right=section(station,-1),section(station,1)
    for k in range(1,10):
        for side_pts in (left,right):
            mid0=(0,side_pts[k][1],station[0])
            mid1=(0,side_pts[k+1][1],station[0])
            pts=list(dict.fromkeys([mid0,side_pts[k],side_pts[k+1],mid1]))
            if len(pts)<3: continue
            if (not j)==(side_pts is right): pts.reverse()
            face('shell',pts,skirt if k<3 else stripe if k==3 else copper if k==4 else body)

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
for side in (-1,1):
    x=side*1.25
    box(min(x,x+side*.027),max(x,x+side*.027),1.44,1.68,door1-.22,door1-.16,'b5bec8')
    handle=parts.pop()
    door=bpy.data.objects['door_right' if side==1 else 'door_left']
    bpy.ops.object.select_all(action='DESELECT')
    handle.select_set(True)
    door.select_set(True)
    bpy.context.view_layer.objects.active=door
    bpy.ops.object.join()

# Floor, driver's seat and rear crew bench inside the actual shell.
floor=spec['floor']
box(-1.07,1.07,floor-.07,floor,rear+.12,3.05,iron)
for x,y,z in [spec['seat'],(-.44,1.25,-4.90)]:
    box(x-.22,x+.22,floor,y-.1,z-.17,z+.17,iron)
    box(x-.28,x+.28,y-.1,y,z-.28,z+.28,'866254')
    box(x-.28,x+.28,y-.005,y+.48,z-.29,z-.20,'714b43')
box(-.79,.79,1.36,1.57,2.78,3.04,iron)
for side in [-1,1]:
    for y in (.33,.54):
        box(*sorted([side*1.12,side*1.27]),y,y+.055,door0+.10,door1-.10,'9eacb7')
_,y,z=spec['rearCoupling']
# Raised gangway surround and inset vestibule at the coupled end.
box(-.82,.82,1.66,2.43,rear-.035,rear+.005,frame)
box(-.76,.76,1.72,2.37,rear-.044,rear-.031,glass)

box(-.15,.15,y-.10,y+.10,z,rear+.05,iron)
finish_node('interior')
# Bogie frames own their four axle wheels. Origins sit on their kingpins.
for index, pivot in enumerate(spec['bogies']):
    box(-.43,.43,.34,.55,pivot-.68,pivot+.68,iron)
    finish_node('bogie_'+str(index))
    bpy.context.scene.cursor.location=(0,-pivot,spec['wheelRadius'])
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    for dz in [-spec['axleSpacing']/2,spec['axleSpacing']/2]:
        for side in [-1,1]:
            r=spec['wheelRadius']
            rings=[[(side*.5+dx,r+r*math.cos(i*math.tau/20),
                     pivot+dz+r*math.sin(i*math.tau/20)) for i in range(20)] for dx in (-.072,.072)]
            solid(rings,[iron])
        finish_node(f'bogie_{index}_axle_{1 if dz<0 else 2}')
bpy.ops.export_scene.gltf(filepath=sys.argv[-1],export_format='GLB',export_yup=True,
    export_apply=True,export_materials='NONE',export_vertex_color='ACTIVE',export_animations=False)
