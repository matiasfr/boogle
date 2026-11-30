"""Classic Boogle bullet. Game +Z ahead, +Y up -> Blender (x,-z,y)."""
import json
import math
import sys
from pathlib import Path
from collections import defaultdict
import bpy
from mathutils import Vector

s = json.loads(Path(__file__).with_suffix(".json").read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
body, blue = s["paintRegions"].values()
iron, rubber, glass, pewter = "354451", "293540", "35566c", "b9c7c8"
parts = defaultdict(list)
normals = defaultdict(list)

def face(part, pts, color, ns=None):
    parts[part].append((pts, color))
    normals[part].append(ns)

def rings(part, rows, colors):
    n = len(rows[0])
    face(part, list(reversed(rows[0])), colors[0])
    for a,b,c in zip(rows,rows[1:],colors):
        for i in range(n):
            j=(i+1)%n
            face(part,[a[i],a[j],b[j],b[i]],c)
    face(part,rows[-1],colors[-1])

def box(part,x,y,z,w,h,d,color):
    rings(part,[[(x+i*w/2,y+j*h/2,z+k*d/2) for i,j in
                  [(-1,-1),(1,-1),(1,1),(-1,1)]] for k in [-1,1]],[color])

def fairing(z,a):
    # Rounded rectangular carriage turns continuously into a circular end section.
    u=max(0,(z-s["noseStart"])/(s["noseEnd"]-s["noseStart"]))
    ca,sa=math.cos(a),math.sin(a)
    t=min(1,max(0,(u-.04)/.64))
    drop=t*t*t*(10+t*(-15+6*t))
    exponent=4.8-2.8*drop
    radius=(abs(ca)**exponent+abs(sa)**exponent)**(-1/exponent)
    taper=math.sqrt(max(.001,1-.905*u**3))
    x=ca*radius*s["halfWidth"]*taper
    y=1.64-.31*u*u+sa*radius*(1.36-.56*drop*max(0,sa)**2)*taper
    return Vector((x,y,z))

def shell_normal(z,a):
    du=fairing(z+.0001,a)-fairing(z-.0001,a)
    da=fairing(z,a+.0001)-fairing(z,a-.0001)
    return da.cross(du).normalized()

rear=s["rear"]
d0,d1=s["door"]
bays=[(-5.71+1.15*i,-4.86+1.15*i) for i in range(4)]
stations=sorted({rear,d0,d0+.09,d1-.09,d1,s["noseStart"],*(z for bay in bays for z in bay),
                 *(round(.6+.1075*i,5) for i in range(1,41))})
angles=[i*math.tau/64 for i in range(64)]
for za,zb in zip(stations,stations[1:]):
    mid=(za+zb)/2
    for i,a in enumerate(angles):
        b=a+math.tau/64
        # Fold to positive side for mirrored windows. Angle is elevation from horizontal.
        elev=math.degrees(math.asin(math.sin((a+b)/2)))
        door=d0<mid<d1 and -44<elev<47
        part=("door_right" if math.cos(a)>0 else "door_left") if door else "shell"
        c=blue if 2<elev<39 and mid<1.8 else body
        if -34 < elev < -28: c=blue
        if elev < -40: c="52626d"
        window=8<elev<34 and (any(l<mid<r for l,r in bays) or d0+.09<mid<d1-.09 or .38<mid<1.65)
        if window: c=glass
        if 1.67<mid<2.87 and 26<elev<87:
            part="canopy"
            c=glass
        if door and (mid<d0+.09 or mid>d1-.09 or elev < -39 or elev>42): c="687782"
        uv=[(za,a),(za,b),(zb,b),(zb,a)]
        face(part,[fairing(z,ang) for z,ang in uv],c,[shell_normal(z,ang) for z,ang in uv])
# Explicit rear bulkhead triangles survive position quantization along the nearly flat walls.
for i,a in enumerate(angles):
    face("shell",[(0,1.64,rear),fairing(rear,angles[(i+1)%len(angles)]),fairing(rear,a)],body)
face("shell",[fairing(s["noseEnd"],a) for a in angles],body)

def button(part,centre,axis,radii,colors):
    # Turned bezel and lens on a common axis, with a flat terminal disc.
    axis=Vector(axis).normalized()
    e=Vector((0,1,0)).cross(axis).normalized()
    f=axis.cross(e)
    rows=[[Vector(centre)+axis*d+r*(e*math.cos(a)+f*math.sin(a)) for a in angles[::2]] for d,r in radii]
    rings(part,rows,colors)

button("shell",(0,1.33,4.84),(0,0,1),[(0,.39),(.06,.40),(.10,.39),(.16,.36),(.18,.31)],
       [iron,pewter,"e7e9dd","eeeede"])
for sign in (-1,1):
    pt=fairing(4.48,.43)
    pt.x*=sign
    button("shell",pt,(sign*.59,.18,.79),[(-.16,.253),(.022,.259),(.062,.229),(.086,.202),(.10,.182)],
           [iron,pewter,"eecb84","fff5c2"])
box("interior",0,s["floor"]-.05,-1.63,1.94,.1,7.60,iron)
# Closed cab bulkhead behind the doorway, with a recessed crew passage suggested in paint.
box("interior",0,1.65,-1.32,2.14,2.24,.11,iron)
box("interior",0,1.59,-1.25,.77,1.62,.04,"4b5b62")
box("interior",0,1.89,-1.225,.51,.48,.024,glass)
# The rear gangway gives the constant-section carriage a recognisable coupled end.
box("shell",0,1.53,rear-.055,1.20,2.14,.11,iron)
box("shell",0,1.53,rear-.123,.97,1.92,.09,"56616b")
box("shell",0,1.92,rear-.175,.64,.58,.03,glass)
x,y,z=s["seat"]
box("interior",x,1,z,.36,.45,.34,iron)
box("interior",x,y-.07,z,.58,.14,.55,"ae7954")
box("interior",x,y+.19,z-.24,.55,.42,.10,"b58964")
box("interior",0,1.45,2.36,1.55,.23,.32,iron)
x,y,z=s["rearCoupling"]
box("interior",x,y,(z+rear+.06)/2,.27,.17,rear+.06-z,iron)
for side in (-1,1):
    box("door_right" if side==1 else "door_left",side*1.255,1.56,d1-.21,.054,.08,.17,pewter)
for i,pivot in enumerate(s["bogies"]):
    part="bogie_"+str(i)
    box(part,0,.39,pivot,.89,.37,1.52,iron)
    for side in (-1,1):
        for dz in (-.51,.51):
            button(part,(side*.5,.355,pivot+dz),(side,0,0),[(-.075,.355),(.075,.355)],[rubber])

def linear(hexcolor):
    cs=[int(hexcolor[i:i+2],16)/255 for i in [0,2,4]]
    return tuple(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in cs)+(1,)

for part,polys in parts.items():
    verts=[]; faces=[]; lut={}
    pivot=(0,.355,s["bogies"][int(part[-1])]) if part.startswith("bogie") else (0,0,0)
    for pts,c in polys:
        ids=[]
        for x,y,z in pts:
            v=tuple(round(k,7) for k in (x-pivot[0],pivot[2]-z,y-pivot[1]))
            if v not in lut: lut[v]=len(verts); verts.append(v)
            ids.append(lut[v])
        faces.append(ids)
    mesh=bpy.data.meshes.new(part)
    mesh.from_pydata(verts,[],faces)
    attr=mesh.color_attributes.new(name="Col",type="FLOAT_COLOR",domain="CORNER")
    loops=[]
    for poly,(_,c),ns in zip(mesh.polygons,polys,normals[part]):
        rgba=linear(c)
        for j in poly.loop_indices: attr.data[j].color=rgba
        poly.use_smooth=bool(ns)
        loops.extend([(x,-z,y) for x,y,z in ns] if ns else [poly.normal[:]]*len(poly.loop_indices))
    mesh.normals_split_custom_set(loops)
    obj=bpy.data.objects.new(part,mesh)
    obj.location=(pivot[0],-pivot[2],pivot[1])
    bpy.context.collection.objects.link(obj)
bpy.ops.export_scene.gltf(filepath=sys.argv[-1],export_format="GLB",export_yup=True,export_materials="NONE",
                          export_vertex_color="ACTIVE",export_animations=False)

