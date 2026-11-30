"""Boogle heavy freight diesel. Game metres (X across, Y up, +Z nose) -> Blender (x,-z,y).
Closed rings describe the hull sections. Each truck/wheelset has its own local pivot.
"""
import bpy
import bmesh
import json
import math
import sys
from pathlib import Path
from mathutils import Vector

s = json.loads(Path(__file__).with_suffix(".json").read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
parts = {}
pivots = {}
main, stripe = s["liveries"]["boogle"]
iron, steel, rim, pane, light = "28313a", "53606b", "86909a", "4d8297", "fff0c2"
H, W, floor = s["deckHalfLength"], s["deckHalfWidth"], s["floor"]


def xyz(p):
    return Vector((p[0], -p[2], p[1]))


def paint(bm, faces, color):
    layer = bm.loops.layers.float_color.get("Col") or bm.loops.layers.float_color.new("Col")
    rgb = [int(color[i:i+2], 16)/255 for i in (0, 2, 4)]
    linear = tuple(v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4 for v in rgb)
    for face in faces:
        for loop in face.loops:
            loop[layer] = (*linear, 1)


def rings(part, color, rows):
    if part not in parts:
        parts[part] = bmesh.new()
    bm = parts[part]
    rings = [[bm.verts.new(xyz(p)) for p in row] for row in rows]
    faces = [bm.faces.new(rings[0]), bm.faces.new(rings[-1])]
    for lower, upper in zip(rings, rings[1:]):
        for i in range(len(lower)):
            j = (i+1) % len(lower)
            faces.append(bm.faces.new((lower[i], lower[j], upper[j], upper[i])))
    bmesh.ops.recalc_face_normals(bm, faces=faces)
    paint(bm, faces, color)


def hull(part, color, levels):
    """Each horizontal octagon specifies height, half-width, rear/front z and corner cut."""
    rows = []
    for y, w, a, b, c in levels:
        rows.append([(x,y,z) for x,z in [(-w+c,a),(w-c,a),(w,a+c),(w,b-c),(w-c,b),(-w+c,b),(-w,b-c),(-w,a+c)]])
    rings(part,color,rows)


def box(part,color,x,y,z,dx,dy,dz):
    rings(part,color,[[(x+u*dx/2,y+h*dy/2,z+v*dz/2) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]]
                      for h in (-1,1)])


def tube(part,color,a,b,r,r2=None,n=12):
    axis = (Vector(b)-Vector(a)).normalized()
    cross = axis.cross(Vector((0,1,0)) if abs(axis.y)<.9 else Vector((1,0,0))).normalized()
    up = axis.cross(cross)
    rings(part,color,[[Vector(p)+radius*(cross*math.cos(i*math.tau/n)+up*math.sin(i*math.tau/n))
                       for i in range(n)] for p,radius in [(a,r),(b,r if r2 is None else r2)]])


# Load-bearing spine, deck, tapered pilots and a chamfered belly tank between trucks.
hull("chassis",iron,[(1.02,W-.14,-H+.12,H-.12,.16),(1.19,W,-H,H,.19)])
hull("paint_stripe",stripe,[(1.19,W,-H,H,.19),(1.30,W,-H,H,.19)])
hull("chassis",steel,[(1.30,W-.01,-H+.01,H-.01,.18),(floor,W-.01,-H+.01,H-.01,.18)])
hull("chassis",iron,[(.23,.69,-1.58,1.58,.18),(.42,.93,-1.70,1.70,.15),(.93,.93,-1.70,1.70,.15),(1.09,.72,-1.63,1.63,.12)])
for sign in [-1,1]:
    z = sign*(H-.12)
    hull("chassis",steel,[(.15,1.08,z-.1,z+.1,.07),(.91,1.19,z-.08,z+.08,.06),(1.08,1.17,z-.07,z+.07,.06)])
    box("chassis",iron,0,s["couplerHeight"],sign*(H+.08),.27,.19,.42)
    box("chassis",steel,0,s["couplerHeight"],sign*(H+.25),.39,.23,.14)

# Independent freight trucks. The tyre meets the rail at y=0, x=+/-gauge/2.
for i,cz in enumerate(s["truckCentres"]):
    truck = ["rear_truck","front_truck"][i]
    pivots[truck]=(0,.61,cz)
    box(truck,iron,0,.78,cz,1.24,.45,2.10)
    for side in (-1,1):
        box(truck,steel,side*.78,.64,cz,.19,.28,2.20)
    for j in range(3):
        z=cz+(j-1)*s["axlePitch"]
        axle=f"{truck}_axle_{j+1}"
        r=s["wheelRadius"]
        pivots[axle]=(0,r,z)
        tube(axle,iron,(-.56,r,z),(.56,r,z),.11)
        for side in (-1,1):
            x=side*s["railGauge"]/2
            tube(axle,rim,(x-.09,r,z),(x+.09,r,z),r,n=20)
            tube(axle,steel,(x+side*.097,r,z),(x+side*.14,r,z),r*.84,n=16)
            tube(truck,iron,(side*.68,r+.05,z),(side*.91,r+.05,z),.18,n=8)
            tube(truck,rim,(side*.90,r+.05,z),(side*.95,r+.05,z),.105,n=8)

# Hood core and flared cooling compartment, each with clipped corners.
hull("paint_body",main,[(floor+.012,.69,-4.30,1.416,.09),(2.84,.69,-4.30,1.416,.09),(3.02,.53,-4.23,1.38,.09)])
hull("paint_body",main,[(2.43,.70,-4.32,-1.90,.12),(3.17,1.10,-4.38,-1.80,.16),(3.31,1.03,-4.33,-1.84,.14)])
# Crew cab at the nose. Both side portals remain open behind the windscreen.
for side in (-1,1):
    box("paint_body",main,side*1.13,2.04,2.94,.14,1.36,.68)
    box("paint_body",main,side*1.14,2.43,1.44,.12,2.14,.16)
    box("paint_body",main,side*1.143,3.40,2.33,.135,.22,1.72)
box("paint_body",main,0,2.40,1.44,2.17,2.08,.12)
# Safety nose tapers toward the coupler and rises to the base of the windshield.
hull("paint_body",main,[(floor+.018,1.18,3.09,4.42,.27),(2.22,1.18,3.09,4.40,.27),(2.67,1.10,3.09,4.12,.22)])
hull("paint_body",main,[(3.48,1.29,1.29,3.23,.18),(3.58,1.32,1.27,3.28,.20),(3.80,.99,1.41,3.09,.20)])
# Raked windscreen and gasket, with an actual glazed opening behind it.
def wind(part,color,left,right,bottom,top,offset):
    def z(y): return 3.47-(y-2.64)*.36+offset
    rings(part,color,[[(x,y,z(y)+d) for x,y in [(left,bottom),(right,bottom),(right,top),(left,top)]]
                       for d in (0,.035)])
for left,right in [(-1.12,-1.035),(-.049,.049),(1.035,1.12)]:
    wind("chassis",iron,left,right,2.61,3.51,.006)
for low,high in [(2.61,2.68),(3.43,3.50)]:
    wind("chassis",iron,-1.04,1.04,low,high,.009)
for left,right in [(-1.04,-.04),(.04,1.04)]:
    wind("cab_glass",pane,left,right,2.66,3.45,-.018)
for side in (-1,1):
    door="door_right" if side>0 else "door_left"
    pivots[door]=(side*1.14,floor,1.54)
    box(door,steel,side*1.145,1.97,2.06,.105,1.19,1.05)
    for z in [1.57,2.54]:
        box(door,steel,side*1.145,2.91,z,.103,.71,.078)
    box(door,steel,side*1.145,3.25,2.06,.104,.08,1.05)
# Seat pan, pedestal and shaped backrest face +Z.
driver=s["driver"]
x,y,z=driver["x"],driver["seat"],driver["z"]
tube("interior",steel,(x,floor,z),(x,y-.10,z),.12)
box("interior",iron,x,y-.065,z,.53,.13,.49)
box("interior",iron,x,y+.25,z-.22,.54,.54,.09)
# Twin radiator shutters follow the swept wing side instead of sitting on a vertical plate.
for side in (-1,1):
    def shutter(z0,z1,low,high,depth,color,thick):
        rows=[]
        for d in (0,thick):
            rows.append([(side*(.70+(y-2.43)*(.40/.74)+depth+d),y,z) for y,z in
                         [(low,z0),(low,z1),(high,z1),(high,z0)]])
        rings("chassis",color,rows)
    for a,b in [(-4.13,-3.14),(-3.03,-2.05)]:
        shutter(a,b,2.55,3.13,.012,iron,.028)
        for y in [2.65,2.80,2.95]:
            shutter(a+.04,b-.04,y,y+.049,.041,steel,.023)
    for z in [-1.18,-.34,.50]:
        box("chassis",iron,side*.704,2.58,z,.045,.30,.62)
        box("chassis",steel,side*.731,2.58,z,.036,.055,.54)
    # Continuous guard beside the machinery, interrupted at the access ladder below the cab door.
    x=side*1.285
    y=floor+.68
    for start,end in [(-4.43,1.46),(2.69,4.43)]:
        tube("paint_stripe",stripe,(x,y,start),(x,y,end),.047,n=10)
        count=round((end-start)/1.15)
        for j in range(count+1):
            zp=start+(end-start)*j/count
            tube("paint_stripe",stripe,(x,floor-.005,zp),(x,y,zp),.044,n=10)
    for yy in [.54,.81,1.08]:
        box("chassis",steel,side*1.22,yy,2.08,.31,.075,.83)
    for zp in (1.70,2.46):
        box("chassis",iron,side*1.11,.85,zp,.085,.89,.075)
    # Handholds and accent stripe low on the nose. The glowing faces sit on the front pilot deck.
    box("chassis",iron,side*.95,1.49,4.40,.36,.32,.24)
    tube("chassis",light,(side*.95,1.51,4.51),(side*.95,1.51,4.55),.10,n=12)
    box("cab_glass",pane,side*1.128,3.07,2.92,.042,.68,.56)
    box("chassis",iron,side*1.14,3.07,2.65,.08,.81,.075)
    for z in (1.58,2.52):
        box("chassis",iron,side*1.123,2.06,z,.05,.27,.05)
# The wing has a second intake across the tail, visible from the loading road.
for x in (-.34,.34):
    box("chassis",iron,x,2.87,-4.339,.58,.34,.065)
    for y in (2.80,2.91):
        box("chassis",steel,x,y,-4.377,.50,.045,.034)
# Wide cast equalizers join the three visible journals; tank bands stop between the trucks.
for i,cz in enumerate(s["truckCentres"]):
    truck = ["rear_truck","front_truck"][i]
    for side in (-1,1):
        for offset in (-.41,.41):
            box(truck,steel,side*.85,.48,cz+offset,.14,.13,.43)
            for zz in (-.095,.095):
                tube(truck,rim,(side*.85,.52,cz+offset+zz),(side*.85,.66,cz+offset+zz),.061,n=8)
for z in (-1.28,1.28):
    hull("chassis",steel,[(.222,.70,z-.065,z+.065,.025),(.416,.943,z-.07,z+.07,.025),
                          (.935,.943,z-.07,z+.07,.025),(1.063,.75,z-.065,z+.065,.025)])
# Fill the wedge between the raked front glazing and the cab side glass.
for side in (-1,1):
    rings("cab_glass",pane,[[(side*(1.112+d),y,z) for y,z in [(2.72,3.18),(2.72,3.42),(3.39,3.185)]]
                            for d in (0,.022)])
# Fan collars and three crossing bars over each deep fan well.
for z in (-3.69,-2.51):
    tube("chassis",steel,(0,3.29,z),(0,3.37,z),.49,n=20)
    tube("chassis",iron,(0,3.372,z),(0,3.40,z),.43,n=20)
    for angle in (0,math.pi/3,2*math.pi/3):
        xx,zz=.395*math.cos(angle),.395*math.sin(angle)
        tube("chassis",steel,(-xx,3.412,z-zz),(xx,3.412,z+zz),.024,n=6)
    tube("chassis",steel,(0,3.402,z),(0,3.448,z),.11,n=12)
# Raised air intake, exhaust and roof horn give the top line a hierarchy.
hull("paint_body",main,[(2.99,.55,.30,1.41,.10),(3.24,.52,.32,1.40,.10)])
box("chassis",iron,0,3.14,-.68,.34,.30,.43)
box("chassis",steel,0,3.31,-.68,.39,.07,.48)
tube("chassis",steel,(0,3.75,1.76),(0,3.89,1.76),.077)
for x in (-.115,.115):
    tube("chassis",iron,(x,3.92,1.53),(x,3.92,1.98),.045,.106)
    tube("chassis",steel,(x,3.92,1.965),(x,3.92,1.992),.112)
    tube("chassis",iron,(x,3.92,1.99),(x,3.92,2.00),.079)
# High mounted headlamp and the short nose's paint band. Follow its corner cuts.
box("chassis",iron,0,3.61,3.22,.56,.18,.18)
for x in [-.14,.14]:
    tube("chassis",light,(x,3.61,3.309),(x,3.61,3.33),.068)
hull("paint_stripe",stripe,[(2.13,1.187,3.30,4.414,.269),(2.22,1.187,3.30,4.414,.269)])


for name,bm in parts.items():
    pivot=xyz(pivots.get(name,(0,0,0)))
    bmesh.ops.translate(bm,verts=list(bm.verts),vec=-pivot)
    mesh=bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    mesh.color_attributes.active_color=mesh.color_attributes["Col"]
    obj=bpy.data.objects.new(name,mesh)
    obj.location=pivot
    bpy.context.scene.collection.objects.link(obj)
bpy.ops.export_scene.gltf(filepath=sys.argv[sys.argv.index("--")+1],export_format="GLB",export_yup=True,
                          export_apply=True,export_materials="NONE",export_vertex_color="ACTIVE",export_animations=False)
