"""The picked wedge. Metres; +Z points to the nose. Hard planar panels meet at signed
perimeter landmarks. The windscreen is open-backed so the seated driver can see ahead.
"""
import json
import math
import sys
from pathlib import Path
import bpy
from mathutils import Vector

spec = json.loads(Path(__file__).with_suffix('.json').read_text())
body, stripe = spec['liveries']['Silver']
band, skirt, steel, pane = '27333e','45515e','677583','344b5b'
bpy.ops.wm.read_factory_settings(use_empty=True)
groups = {}


def xyz(p):
    return Vector((p[0],-p[2],p[1]))


def mesh(group,color,verts,faces):
    data = bpy.data.meshes.new(group)
    data.from_pydata([xyz(v) for v in verts],[],faces)
    attr = data.color_attributes.new(name='Col',type='BYTE_COLOR',domain='CORNER')
    rgb = [int(color[i:i+2],16)/255 for i in (0,2,4)]
    for loop in attr.data:
        loop.color_srgb=(*rgb,1)
    obj=bpy.data.objects.new(group,data)
    bpy.context.collection.objects.link(obj)
    groups.setdefault(group,[]).append(obj)


def panel(group,color,pts,normal):
    n=(Vector(pts[1])-Vector(pts[0])).cross(Vector(pts[2])-Vector(pts[0]))
    order=list(range(len(pts)))
    mesh(group,color,pts,[order if n.dot(Vector(normal))>=0 else order[::-1]])


def box(group,color,x,y,z,dx,dy,dz):
    pts=[(x+i*dx/2,y+j*dy/2,z+k*dz/2) for k in (-1,1) for j in (-1,1) for i in (-1,1)]
    mesh(group,color,pts,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)])


def rod(group,color,a,b,r,n=12):
    start,end=xyz(a),xyz(b)
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=(end-start).length,location=(start+end)/2)
    obj=bpy.context.object
    obj.rotation_euler=(end-start).to_track_quat('Z','Y').to_euler()
    attr=obj.data.color_attributes.new(name='Col',type='BYTE_COLOR',domain='CORNER')
    rgb=[int(color[i:i+2],16)/255 for i in (0,2,4)]
    for loop in attr.data: loop.color_srgb=(*rgb,1)
    groups.setdefault(group,[]).append(obj)


# Signed half-perimeter: normalized width, nose setback, fraction of the stripe's downward kick.
# Fixed side stations divide the door and the window jambs. Rear corners are clipped as well.
d0,d1=spec['door']
nose,tail,w=spec['nose'],spec['tail'],spec['halfWidth']
face=[(0,0,1),(.40,.10,1),(.90,.95,.83),(1,1.72,0)]
stations=face+[(1,z,0) for z in (2.23,d1,d0,-4.68)]+[(.85,tail,0),(0,tail,0)]
# Height, width inset, front setback, finish above this row, extra height at the nose.
rows=[(.09,.24,.32,'equipment',.015),(.27,.13,.12,'equipment',.0),
      (.55,.0,0,'body',-.047),(.62,0,.04,'body',-.035),
      (1.12,0,.16,'accent',-.42),(1.32,0,.23,'body',-.46),
      (1.56,0,.90,'frame',-.035),(1.64,.012,.99,'window',-.04),
      (2.35,.045,1.91,'frame',.02),(2.43,.058,2.02,'body',.02),
      (2.57,.13,2.19,'body',.015),(2.76,.29,2.49,'roof',0)]
# Upper facet side meets the cab aft of the rake. The stripe finishes kicking by the cab.
def point(k,j,side):
    y,inset,setback,_,kick=rows[k]
    x,at,drop=stations[j]
    if j<len(face):
        z=nose-at*(1-.58*min(1,setback/.90))-setback
        if j==3: z=max(z,2.27)
    else:
        z=at
        if j>=8: z+=max(0,inset-.04)*.7
    # Lift the skirt shoulder on the broadside, tapering out before the nose facets.
    blend = 1 if j>=4 else 0
    y += {2:.10,3:.15}.get(k,0)*blend
    inset += {2:.095,3:.008,10:.065}.get(k,0)*blend
    return (side*x*(w-inset),y+kick*drop,z)


def interp(a,b,t):
    return tuple(x+(y-x)*t for x,y in zip(a,b))


def inset_quad(pts,s0,s1,t0,t1):
    a,b,c,d=pts
    return [interp(interp(a,b,s),interp(d,c,s),t) for s,t in [(s0,t0),(s1,t0),(s1,t1),(s0,t1)]]


def windscreen(pts,j,side,outward):
    # No central mullion: neighbouring panels share both lip and inset glass edges.
    edge=.29 if j==2 else 1
    upper=.90
    lower=.08
    lip=inset_quad(pts,0,edge,lower,upper)
    glass=[(x*.975,y,z-.050) for x,y,z in lip]
    for a,b in [(0,1),(2,3)]+([(1,2)] if j==2 else []):
        panel('equipment','53616a',[lip[a],lip[b],glass[b],glass[a]],outward)
    for lo,hi in [(0,lower),(upper,1)]:
        panel('equipment',band,inset_quad(pts,0,edge,lo,hi),outward)
    if j==2:
        panel('equipment',band,inset_quad(pts,edge,1,0,1),outward)
    panel('glass',pane,glass,outward)


for side in (-1,1):
    door='door_left' if side<0 else 'door_right'
    for j in range(len(stations)-1):
        for k,(_,_,_,finish,_) in enumerate(rows[:-1]):
            pts=[point(kk,jj,side) for kk,jj in [(k,j),(k,j+1),(k+1,j+1),(k+1,j)]]
            outward=(side if j>0 else 0,0,1 if j<4 else -1 if j>=7 else 0)
            is_door=j==5 and 2<=k<=9
            part=door if is_door else finish if finish in ('body','accent') else 'equipment'
            color={'equipment':skirt if k else band,'body':body,'accent':stripe,'frame':band,'window':band}[finish]
            if is_door and 4<=k<=8: color=band
            if finish=='accent' and j<2:
                color=body if j==0 else band
                part='body' if j==0 else 'equipment'
            if finish=='window' and j<3:
                windscreen(pts,j,side,outward)
                continue
            if k==7 and j in (5,6):
                continue  # Apertured side belt and moving door window below.
            if j>=4 and k==2:
                part,color='equipment','75808b'
            if j==5 and k==1:
                pts=[(x-side*.145,y,z) for x,y,z in pts]
            if is_door:
                pts=[(x-side*.067,y,z) for x,y,z in pts]
            panel(part,color,pts,outward)
            if finish=='accent' and j==1:
                lens=inset_quad(pts,.045,.955,.27,.73)
                panel('lights','fff5d7',[(x+side*.002,y,z+.006) for x,y,z in lens],outward)
            if is_door:
                # Inside lining moves with the door too.
                panel(door,band,[(x-side*.04,y,z) for x,y,z in pts],(-side,0,0))
            elif 3<=j<=5 and k>=2:
                # Trim the cab to the actual roof rake and shoulders, including the narrow A-pillars.
                lining=[(x-side*.030,y-.020,z) for x,y,z in pts]
                panel('equipment','455360',lining,(-side,-.4,0))
# Split the roof on the cab bulkhead so the fitted engine can reveal its interior.
seam = 6  # d0, at the rear of the crew door
cab_cap = [point(-1,j,1) for j in range(seam+1)] + [point(-1,j,-1) for j in range(seam,0,-1)]
aft_cap = [point(-1,j,1) for j in range(seam,len(stations))] + [point(-1,j,-1) for j in range(len(stations)-2,seam-1,-1)]
panel('cab_roof',body,cab_cap,(0,1,0))
panel('body',body,aft_cap,(0,1,0))

box('equipment',skirt,0,spec['floor']-.045,-.30,2.14,.09,8.07)
# Driver's low bucket behind the screen and the rear drawbar at rail +0.52.
x,y,z=spec['seat']
rod('equipment',steel,(x,.60,z),(x,y-.05,z),.085)
box('equipment','485768',x,y-.045,z,.52,.09,.50)
box('equipment','485768',x,y+.23,z-.22,.50,.50,.08)
box('equipment',skirt,0,spec['couplingHeight'],-4.94,.23,.16,.30)
for end in (-1,1):
    group='bogie_front' if end>0 else 'bogie_rear'
    cz=end*spec['bogieCentre']
    box(group,band,0,.44,cz,1.23,.26,1.48)
    for axle in (-.56,.56):
        for side in (-1,1):
            x=side*spec['gauge']/2
            rod(f'{group}_axle_{1 if axle<0 else 2}',skirt,(x-.09,.31,cz+axle),(x+.09,.31,cz+axle),.31,16)
# Map a panel onto the sloping side face. Its position follows the actual skin at each height.
def side_pt(side,y,z,offset=.0):
    k=next(k for k in range(len(rows)-1) if rows[k][0]<=y<=rows[k+1][0])
    t=(y-rows[k][0])/(rows[k+1][0]-rows[k][0])
    inset=rows[k][1]*(1-t)+rows[k+1][1]*t
    return (side*(w-inset+offset),y,z)


def clipped(y0,y1,z0,z1,r):
    return [(y0,z0+r),(y0,z1-r),(y0+r,z1),(y1-r,z1),(y1,z1-r),(y1,z0+r),(y1-r,z0),(y0+r,z0)]


def side_panel(group,color,side,outline,proud):
    panel(group,color,[side_pt(side,y,z,proud) for y,z in outline],(side,0,0))


def round_rect(y0,y1,z0,z1,r):
    points=[]
    for cy,cz,angle in [(y0+r,z0+r,180),(y0+r,z1-r,270),(y1-r,z1-r,0),(y1-r,z0+r,90)]:
        for step in range(4):
            a=math.radians(angle+step*30)
            points.append((cy+r*math.sin(a),cz+r*math.cos(a)))
    return points


def rim(group,side,outer,inner,outer_depth,inner_depth,color):
    for i in range(len(outer)):
        j=(i+1)%len(outer)
        pts=[side_pt(side,*p,depth) for p,depth in [(outer[i],outer_depth),(outer[j],outer_depth),
                                                     (inner[j],inner_depth),(inner[i],inner_depth)]]
        panel(group,color,pts,(side,0,0))


def window(group,side,z0,z1,depth,door=False):
    # Mesh the surround up to the opening; the well and its angular reveal are actual geometry.
    y0,y1=1.64,2.35
    margin=.13 if door else .065
    lip=clipped(y0+.066,y1-.065,z0+margin,z1-margin,.050)
    outer=[(y0,z0),(y0,z1),(y0,z1),(y1,z1),(y1,z1),(y1,z0),(y1,z0),(y0,z0)]
    for i in range(8):
        j=(i+1)%8
        outline=[outer[i]]+([outer[j]] if outer[i]!=outer[j] else [])+[lip[j],lip[i]]
        side_panel(group,band,side,outline,depth)
    inner=clipped(y0+.082,y1-.081,z0+margin+.018,z1-margin-.018,.044)
    rim(group,side,lip,inner,depth,depth-.034,'4c5b66')
    side_panel(group,'455e6e',side,inner,depth-.034)
    if door:
        panel(group,'465362',[side_pt(side,*p,depth-.044) for p in outer[::2]],(-side,0,0))


for side in (-1,1):
    door='door_left' if side<0 else 'door_right'
    pitch=(d0+4.68)/8
    for i in range(8):
        start=-4.68+i*pitch
        window('equipment',side,start,start+pitch,0)
    window(door,side,d0,d1,-.067,True)
    # Cab quarterlight is a trapezoid following the windscreen rake.
    side_panel('equipment','496e85',side,[(1.69,2.34),(1.70,3.27),(1.75,3.30),
               (2.29,2.75),(2.30,2.36),(2.26,2.32)],.015)
    # Fixed structural jamb, rounded corners and recessed leaf. All door furniture travels with the leaf.
    outer=round_rect(.54,2.54,d0-.036,d1+.036,.10)
    lip=round_rect(.585,2.50,d0+.012,d1-.012,.080)
    rim('equipment',side,outer,lip,.012,.020,'586572')
    rim('equipment',side,lip,lip,.020,-.072,'26343f')
    # The step treads tuck inside the clearance envelope.
    for height,x in ((.29,1.058),(.48,1.11)):
        box('equipment',steel,side*x,height,(d0+d1)/2,.17,.044,d1-d0-.13)
    box(door,'c0c9cf',side*(w-.014),1.48,d1-.14,.080,.21,.048)
# Rear viewport embedded within the graphite belt.
panel('equipment','496b80',[(-.86,1.69,tail-.005),(.86,1.69,tail-.005),(.83,2.30,tail-.005),
                            (-.83,2.30,tail-.005)],(0,0,-1))
# Light interior bulkhead behind the driver, lower dash and forward view through the glass.
bulkhead=[(-1.155,.58),(1.155,.58),(1.155,2.32),(1.025,2.51),(-1.025,2.51),(-1.155,2.32)]
panel('equipment','465362',[(x,y,1.16) for x,y in bulkhead],(0,0,1))
# Interior surfaces keep the sky/grid from showing through the far wall and roof.
for side in (-1,1):
    panel('equipment','4b5663',[(side*1.12,.60,2.17),(side*1.12,.60,3.46),
          (side*1.12,1.54,3.46),(side*1.12,2.37,2.51),(side*1.12,2.47,2.17)],(-side,0,0))
    # Interior returns follow the bezel to close the line of sight past the control desk.
    panel('equipment','455360',[point(7,3,side),point(8,3,side),(side*1.12,2.47,2.17),
                                (side*1.12,1.54,2.17)],(-side,0,0))
box('equipment','586575',0,2.49,1.73,1.95,.035,1.14)
# Close off the space under the windscreen with a dark interior sill.
cowl=[point(7,j,1) for j in range(4)]+[point(7,j,-1) for j in (3,2,1)]
panel('equipment','435461',[(x*.975,y-.045,z-.055) for x,y,z in cowl],(0,1,0))
box('equipment','485865',0,1.55,3.09,1.57,.12,.43)
box('equipment','9e6952',-.36,1.62,3.07,.45,.044,.20)
box('equipment','895d47',-.36,1.59,1.70,.45,.36,.085)
# Raised asymmetric single-arm collector over a low plinth at the rear. One moving assembly.
box('equipment','596472',0,2.80,-2.70,.89,.08,1.10)
for side in (-1,1):
    rod('equipment','74828b',(side*.29,2.84,-2.73),(side*.29,2.93,-2.73),.075)
    heel=(side*.27,2.93,-2.73)
    elbow=(side*.19,3.30,-1.97)
    crown=(side*.32,3.69,-2.76)
    rod('pantograph',steel,heel,elbow,.050,8)
    rod('pantograph',band,elbow,crown,.046,8)
rod('pantograph',steel,(-.24,3.30,-1.97),(.24,3.30,-1.97),.068,10)
box('pantograph',band,0,3.71,-2.76,1.01,.063,.15)
for side in (-1,1):
    rod('pantograph',steel,(side*.49,3.71,-2.76),(side*.61,3.65,-2.76),.031,8)

for name,parts in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for obj in parts: obj.select_set(True)
    bpy.context.view_layer.objects.active=parts[0]
    bpy.ops.object.join()
    obj=bpy.context.object
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    if name in ('bogie_front','bogie_rear'):
        pivot=xyz((0,.45,(1 if name.endswith('front') else -1)*spec['bogieCentre']))
        for vert in obj.data.vertices: vert.co-=pivot
        obj.location=pivot
    obj.name='electric_'+name
bpy.ops.export_scene.gltf(filepath=sys.argv[sys.argv.index('--')+1],export_format='GLB',export_yup=True,
                          export_materials='NONE',export_vertex_color='ACTIVE',export_animations=False)
