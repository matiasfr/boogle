"""Original Boogle passenger diesel. Game metres (x across, y up, +z forward) -> Blender (x,-z,y).
Each colour region, opening door and pivoting bogie has its own mesh. Bogie geometry is pivot-local."""
import json
import math
import sys
from collections import defaultdict
from pathlib import Path
import bpy
import bmesh

spec = json.loads(Path(__file__).with_suffix('.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
parts = defaultdict(list)
body, band, fixed, glass = 'paint_body', 'paint_stripe', 'diesel_fittings', 'cab_glazing'
teal, gold = [c[1:] for c in spec['liveries']['coast']]
ink, rubber, steel, silver, pane = '21333c', '30363c', '637783', 'a7b8b7', '466a83'
w, rear = spec['halfWidth'], spec['rear']
floor = spec['cab']['floor']
d0, d1 = spec['cab']['doorZ']

def loft(node, color, rings):
    n = len(rings[0])
    faces = [tuple(range(n)), tuple(reversed(range((len(rings)-1)*n, len(rings)*n)))]
    for j in range(len(rings)-1):
        for k in range(n):
            a, b = j*n+k, j*n+(k+1)%n
            faces.append((b,a,a+n,b+n))
    parts[node].append((color, sum(rings, []), faces))

def footprint(y, width, z0, z1, corner):
    corner = min(corner, (z1-z0)*0.42)
    return [(x,y,z) for x,z in [(-width+corner,z0),(width-corner,z0),(width,z0+corner),
        (width,z1-corner),(width-corner,z1),(-width+corner,z1),(-width,z1-corner),(-width,z0+corner)]]

def shell(node,color,*levels):
    loft(node,color,[footprint(*level) for level in levels])

def panel(node,color,x0,x1,yz):
    loft(node,color,[[(x,y,z) for y,z in yz] for x in [x0,x1]])

def box(node,color,x0,x1,y0,y1,z0,z1):
    panel(node,color,x0,x1,[(y0,z0),(y0,z1),(y1,z1),(y1,z0)])

def disc(node,color,axis,at,radius,depth,n=20):
    rings=[]
    for h in [-depth/2,depth/2]:
        ring=[]
        for i in range(n):
            a=2*math.pi*i/n
            u,v=radius*math.cos(a),radius*math.sin(a)
            dx,dy,dz=(h,u,v) if axis=='x' else (u,h,v) if axis=='y' else (u,v,h)
            ring.append((at[0]+dx,at[1]+dy,at[2]+dz))
        rings.append(ring)
    loft(node,color,rings)

# Load-bearing sill, continuous floor and two separate volumes either side of a genuinely hollow front cab.
shell(body,teal,(0.92,w-.12,rear+.08,4.07,.22),(floor,w,rear,4.29,.32))
shell(body,teal,(floor,w,rear,d0,.12),(3.10,w,rear,d0,.12),(3.36,w-.18,rear+.13,d0,.13))
shell(body,teal,(floor,w,3.10,4.29,.32),(1.86,w,3.10,4.23,.32),(2.19,w-.06,3.15,3.92,.23))
shell(body,teal,(3.27,w-.018,d0-.18,3.17,.14),(3.49,w-.21,d0-.18,2.96,.18))
for side in (-1,1):
    a,b=sorted([side*(w-.09),side*w])
    panel(body,teal,a+.011,b-.011,[(floor+.012,d1),(floor+.012,3.89),(2.18,3.68),(2.18,d1)])
    panel(body,teal,a+.015,b-.015,[(3.14,d0-.12),(3.14,d1+.14),(3.33,2.97),(3.33,d0-.12)])
    # Raked A posts and side windows. Open doors leave the clear height to the header.
    panel(fixed,ink,a,b,[(2.15,3.62),(2.15,3.79),(3.32,2.99),(3.32,2.81)])
    panel(glass,pane,a+.025,b-.025,[(2.18,d1+.10),(2.18,3.66),(3.24,2.91),(3.20,d1+.10)])
    box(fixed,ink,a+.004,b-.004,2.16,3.27,d1,d1+.105)
    name='cab_door_right' if side>0 else 'cab_door_left'
    box(name,ink,a,b,floor+.012,2.23,d0+.018,d1-.012)
    box(name,ink,a,b,2.94,3.13,d0+.018,d1-.012)
    for z in [d0+.018,d1-.10]:
        box(name,ink,a,b,2.23,2.94,z,z+.077)
    box(fixed,steel,side*1.07-.16,side*1.07+.16,.87,.96,d0+.05,d1-.04)
    box(fixed,silver,side*1.12-.12,side*1.12+.12,1.09,1.16,d0+.06,d1-.05)
# A two-piece panoramic screen; the central rubber mullion and visor follow its rake.
def wind(node,c,left,right,y0,y1):
    def face(y,x):
        t=(y-2.17)/1.13
        return (x*(1.07-.095*t),y,3.95-.86*t-.20*abs(x))
    points=[face(y0,left),face(y0,right),face(y1,right),face(y1,left)]
    loft(node,c,[points,[(x,y,z-.038) for x,y,z in points]])
# Wrap each A pillar around the corner between the two planes of glazing.
for side in [-1,1]:
    loft(fixed,ink,[[(side*x,y,z) for x,z in section] for y,section in [
        (2.17,[(1.03,3.76),(1.22,3.79),(1.26,3.64),(1.02,3.67)]),
        (3.29,[(.94,2.91),(1.20,3.00),(1.26,2.86),(.94,2.82)])]])
for a,b in [(-1,-.025),(.025,1)]:
    wind(glass,pane,a,b,2.20,3.245)
for a,b in [(-1.025,-.98),(-.025,.025),(.98,1.025)]:
    wind(fixed,ink,a,b,2.17,3.295)
for a,b in [(-1,0),(0,1)]:
    wind(fixed,ink,a,b,2.17,2.205)
    wind(fixed,ink,a,b,3.245,3.295)
# Two equal-length trucks centred under the ends; wheels contact the rails at Â±gauge/2.
pivots={}
for end in [-1,1]:
    node='bogie_front' if end==1 else 'bogie_rear'
    pivots[node]=end*spec['bogieZ']
    box(node,rubber,-.66,.66,.45,.78,-.88,.88)
    for side in [-1,1]:
        for axle in [-1,1]:
            z=axle*spec['axleSpacing']/2
            wheel=f"{node}_axle_{1 if axle<0 else 2}"
            pivots[wheel]=pivots[node]
            disc(wheel,rubber,'x',(side*spec['gauge']/2,.405,z),.405,.20)
            disc(wheel,steel,'x',(side*.655,.405,z),.314,.11)
            disc(wheel,silver,'x',(side*.83,.405,z),.145,.18,12)
        panel(node,'9caaa9',side*.70,side*.79,[(.31,-.77),(.31,.78),(.51,.91),(.68,.73),(.62,.27),(.48,.17),(.48,-.17),(.62,-.27),(.68,-.73)])
box(fixed,ink,-.83,.83,.35,.94,-1.43,1.43)
for end in [-1,1]:
    z=4.26*end
    box(fixed,steel,-.18,.18,spec['couplingHeight']-.10,spec['couplingHeight']+.10,z-.26,z+.26)
    box(fixed,ink,-.58,.58,.50,.99,z-.07,z+.08)
# Side radiator banks and rising tail flashes. The side ribbons die into the entry jamb.
for side in [-1,1]:
    def skin(node,color,x,yz,thick=.025):
        panel(node,color,side*x,side*(x+thick),yz)
    skin(band,gold,w+.004,[(1.60,d0-.13),(1.60,-2.72),(2.00,-3.46),(2.00,rear+.13),
        (2.24,rear+.13),(2.24,-3.40),(1.84,-2.66),(1.84,d0-.13)])
    skin(band,gold,w+.005,[(1.60,d1),(1.60,3.86),(1.83,3.86),(1.84,d1)])
    skin(fixed,ink,w+.008,[(1.94,-2.64),(1.94,-.22),(2.04,-.10),(2.91,-.10),(2.91,-2.64)])
    for y in [2.07,2.27,2.47,2.67]:
        skin(fixed,steel,w+.036,[(y,-2.53),(y,-.23),(y+.092,-.23),(y+.092,-2.53)],.046)
    for z in [-1.80,-.96]:
        skin(fixed,ink,w+.085,[(2,z),(2,z+.085),(2.86,z+.085),(2.86,z)],.032)
    # Kick plate and latch live on the sliding door.
    name='cab_door_right' if side>0 else 'cab_door_left'
    skin(name,silver,w+.004,[(1.38,d0+.07),(1.38,d1-.07),(1.47,d1-.07),(1.47,d0+.07)])
    skin(name,silver,w+.004,[(2.03,d1-.18),(2.03,d1-.12),(2.23,d1-.12),(2.23,d1-.18)])
# A chevron across the sloping nose, turning around its clipped corners.
for side in [-1,1]:
    sections=[(0,1.55,4.275),(.86,1.80,4.255),(.97,1.84,4.244),(1.277,1.84,3.92)]
    rings=[]
    for x,y,z in sections:
        rings.append([(side*x,y,z),(side*x,y-.206,z+.028),(side*x,y-.206,z-.026),(side*x,y,z-.055)])
    loft(band,gold,rings)
    box(fixed,ink,side*.76-.204,side*.76+.204,1.26,1.50,4.23,4.305)
    box(fixed,'fff4ce',side*.76-.145,side*.76+.145,1.31,1.45,4.303,4.326)
    box(fixed,ink,side*.87-.14,side*.87+.14,1.56,1.77,rear-.034,rear+.012)
    box(fixed,'ea6551',side*.87-.082,side*.87+.082,1.60,1.73,rear-.052,rear-.028)
# A chamfered plough ties the front drawgear to the nose.
shell(fixed,steel,(.39,.77,3.74,4.26,.18),(.59,1.04,3.74,4.21,.21),(.96,1.12,3.74,4.13,.20))
# The roof carries two axial fans and an unmistakably raised, backward-canted exhaust.
for z in [-1.04,-2.15]:
    disc(fixed,steel,'y',(0,3.38,z),.49,.085)
    disc(fixed,ink,'y',(0,3.43,z),.425,.047)
    for i in range(6):
        a=i*math.pi/3
        footprint2=[(.07,-.04),(.36,-.055),(.39,.042),(.13,.095)]
        loft(fixed,steel,[[(u*math.cos(a)-v*math.sin(a),y,z+u*math.sin(a)+v*math.cos(a)) for u,v in footprint2]
                          for y in [3.451,3.476]])
    disc(fixed,silver,'y',(0,3.48,z),.11,.048,12)
panel(fixed,steel,-.31,.31,[(3.33,-3.62),(3.33,-3.02),(3.67,-3.08),(3.88,-3.72),(3.80,-3.79)])
panel(fixed,ink,-.25,.25,[(3.75,-3.76),(3.79,-3.81),(3.91,-3.74),(3.87,-3.67)])
# Left aisle beside the driver's pedestal, with a low console under the windscreen.
sx,sy,sz=spec['cab']['seat']
box(fixed,steel,sx-.12,sx+.12,floor,sy-.08,sz-.12,sz+.12)
box(fixed,'985f39',sx-.30,sx+.30,sy-.10,sy,sz-.28,sz+.26)
panel(fixed,ink,sx-.29,sx+.29,[(sy-.06,sz-.28),(sy-.06,sz-.17),(sy+.48,sz-.24),(sy+.48,sz-.36)])
panel(fixed,ink,-.94,.94,[(1.61,3.02),(1.61,3.20),(2.18,3.42),(2.13,2.96)])

def linear(s):
    rgb=[int(s[i:i+2],16)/255 for i in (0,2,4)]
    return [v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in rgb]+[1]

for name, pieces in parts.items():
    verts, faces, colors=[],[],[]
    for color, vs, fs in pieces:
        offset=len(verts)
        verts.extend((x,-z,y) for x,y,z in vs)
        faces.extend(tuple(offset+i for i in face) for face in fs)
        colors.extend([color]*len(fs))
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    bm=bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    col=mesh.color_attributes.new('Col','FLOAT_COLOR','CORNER')
    for poly,color in zip(mesh.polygons,colors):
        rgba=linear(color)
        for i in poly.loop_indices:
            col.data[i].color=rgba
    mesh.color_attributes.active_color=col
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.location.y=-pivots.get(name,0)

out=sys.argv[sys.argv.index('--')+1]
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_apply=True,export_yup=True,
    export_vertex_color='ACTIVE',export_materials='NONE',export_animations=False)
