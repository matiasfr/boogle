"""Modern freight toy. Game metres (x,y,z) -> Blender (x,-z,y), exported Y-up.
All geometry is closed. Local parts take linear vertex paint and join by moving module.
"""
import bpy
import bmesh
import json
import math
import sys
from pathlib import Path
from mathutils import Matrix

base = json.loads(Path(__file__).with_name("engine.json").read_text())
spec = json.loads(Path(__file__).with_suffix(".json").read_text())
s, frame, cab = base["scale"], base["frame"], base["cab"]
half = frame["hx"] * s
length = max((cab["zFront"] - cab["zBack"]) * s, cab["post"] + cab["door"] + cab["ahead"])
stretch = length - (cab["zFront"] - cab["zBack"]) * s
end = frame["hz"] * s + stretch / 2
front = cab["zFront"] * s + stretch / 2
back = front - length
floor = cab["floor"] * s + 0.02
roof = floor + cab["fits"] + cab["headroom"]
door0 = back + cab["post"]
door1 = door0 + cab["door"]
door_top = min(roof - 0.12, floor + cab["fits"] + cab["doorHead"])
hx, wall = cab["hxIn"] + cab["wall"], cab["wall"]
red, iron, glass, yellow = "e8392a", "292e37", "283943", spec["accent"]
bpy.ops.wm.read_factory_settings(use_empty=True)
meshes = {name: bmesh.new() for name in ("body", "door", "stool")}


def solid(color, center, size, part="body", radii=None, axial=False):
    bm = meshes[part]
    layer = bm.loops.layers.float_color.get("Col") or bm.loops.layers.float_color.new("Col")
    if radii:
        verts = bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=radii[0],
                                      radius2=radii[1], depth=size)["verts"]
        if axial:
            bmesh.ops.rotate(bm, verts=verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi/2, 3, "X"))
    else:
        verts = bmesh.ops.create_cube(bm, size=1)["verts"]
        bmesh.ops.scale(bm, verts=verts, vec=(size[0], size[2], size[1]))
    x,y,z = center
    bmesh.ops.translate(bm, verts=verts, vec=(x,-z,y))
    rgb = [int(color[i:i+2],16)/255 for i in (0,2,4)]
    linear = tuple(v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4 for v in rgb)
    for face in {f for v in verts for f in v.link_faces}:
        for loop in face.loops:
            loop[layer] = (*linear,1)


def box(color, x, y, z, part="body"):
    axes = (x,y,z)
    solid(color, [(a+b)/2 for a,b in axes], [b-a for a,b in axes], part)


def disc(color,x,y,z,r,depth,part="body",axial=True):
    solid(color,(x,y,z),depth,part,(r,r),axial)


# Frame and coupling buffer centres from A's unit chassis.
box(iron,(-.4*s,.4*s),(.3*s,.96*s),(-end+.08*s,end-.08*s))
box(yellow,(-half,half),(.94*s, floor-.02),(-end,end))
for side in (-1,1):
    solid(iron,(0,.625*s,side*(end-.02*s)),(2*half,.35*s,.2*s))
    for x in (-.55*s,.55*s):
        disc(iron,x,.62*s,side*(end+.13*s),.09*s,.22*s)
        disc(iron,x,.62*s,side*(end+.245*s),.13*s,.05*s)
box(iron,(-hx+.03,hx-.03),(floor-.04,floor),(back+.01,front-.01))
for sign in (-1,1):
    side = sorted((sign*(hx-wall),sign*hx))
    for z in [(back,door0),(door1,front)]:
        box(red,side,(floor-.03,roof),z)
    box(red,side,(door_top,roof),(door0,door1))
    step=(cab["haltDeck"]+floor)/2
    box(iron, sorted((sign*(hx-.1),sign*(hx+.2))), (step-.04,step+.03),(door0+.1,door1-.1))
# Window openings and chunky centre mullions at both ends of the walking cab.
for z in [(back,back+wall),(front-wall,front)]:
    w=hx-wall
    box(red,(-w,w),(floor-.025,roof-.86),z)
    box(red,(-w,w),(roof-.18,roof),z)
    for x in [(-w,-w+.10),(-.045,.045),(w-.10,w)]:
        box(red,x,(roof-.86,roof-.18),z)
box(red,(-hx-.045,hx+.045),(roof,roof+.12),(back-.045,front+.045))
# Mirror this one door at runtime, like A.
for y,z in [((floor-.02,door_top-.62),(door0+.005,door1-.005)),
            ((door_top-.17,door_top-.01),(door0+.005,door1-.005)),
            ((door_top-.62,door_top-.17),(door0+.005,door0+.18)),
            ((door_top-.62,door_top-.17),(door1-.18,door1-.005))]:
    box(red,(hx-.05,hx-.01),y,z,"door")
box(iron,(hx-.012,hx+.035),(floor+.92,floor+.99),(door1-.23,door1-.08),"door")
seat=floor+base["stool"]["seat"]
sx,sz=-(cab["hxIn"]-.58/2-.1),front-.6
disc("a9794c",sx,seat-.03,sz,.2,.06,"stool",False)
disc(iron,sx,(floor+seat)/2-.02,sz,.05,seat-floor,"stool",False)
disc(iron,sx,floor+.015,sz,.17,.05,"stool",False)
disc(iron,sx,floor+base["stool"]["footrest"],sz,.15,.026,"stool",False)
hw=spec["hoodHalfWidth"]
top=floor+spec["hoodHeight"]
box(red,(-hw,hw),(floor-.022,top),(front,end-.18))
# Canted roof shoulders, with the lamp socket nested into the brow.
def brow():
    bm = meshes["body"]
    layer = bm.loops.layers.float_color.get("Col")
    rows = [[bm.verts.new((x,-z,y)) for x,y in [(-hx-.04,roof+.115),(hx+.04,roof+.115),
              (hx-.16,roof+.31),(-hx+.16,roof+.31)]] for z in (back-.035,front+.035)]
    faces = [bm.faces.new(rows[0]),bm.faces.new(rows[1])]
    for i in range(4):
        j=(i+1)%4
        faces.append(bm.faces.new((rows[0][i],rows[0][j],rows[1][j],rows[1][i])))
    for face in faces:
        for loop in face.loops:
            loop[layer]=(0.80695,0.04092,0.02315,1)
    bmesh.ops.recalc_face_normals(bm,faces=faces)

brow()
# Smoked sunshades identify the two panes, while the lower opening preserves the cab sightline.
for x in ((-hx+wall+.10,-.045),(.045,hx-wall-.10)):
    box(glass,x,(roof-.39,roof-.17),(back-.012,back+.018))
for x,y,r in [(0,roof+.12,.16),(-.68,floor+.31,.135),(.68,floor+.31,.135)]:
    disc(iron,x,y,back-.045,r,.12)
    disc("fff4ce",x,y,back-.108,r*.74,.032)
# Horn faces the cab end. Recessed-looking dark insert within a grey flared rim.
hz=back+.5
solid(iron,(0,roof+.35,hz),(.18,.16,.16))
solid("555961",(0,roof+.48,hz),.47,"body",(.16,.07),True)
disc(iron,0,roof+.48,hz-.238,.117,.012)
for sign in (-1,1):
    rail_x=sign*(half-.065)
    rail_y=floor+spec["railHeight"]
    disc(iron,rail_x,rail_y,(front+end-.1)/2,.054,end-.1-front)
    for z in (front+.08,(front+end)/2,end-.17):
        disc(iron,rail_x,(floor+rail_y)/2-.015,z,.05,rail_y-floor+.02,axial=False)
    # Three wide, recessed-looking radiator openings at eye level.
    for z in (front+.42,front+1.07,front+1.72):
        solid(iron,(sign*(hw+.006),top-.39,z),(.036,.47,.46))
        for dy in (-.11,.075):
            solid("575b60",(sign*(hw+.035),top-.39+dy,z),(.045,.052,.405))
box("393c42",(-hw+.06,hw-.06),(top-.02,top+.065),(front+.08,end-.28))

for name,bm in meshes.items():
    mesh=bpy.data.meshes.new("engine_"+name)
    bm.to_mesh(mesh)
    bm.free()
    mesh.color_attributes.active_color=mesh.color_attributes["Col"]
    obj=bpy.data.objects.new(mesh.name,mesh)
    bpy.context.scene.collection.objects.link(obj)
    bevel=obj.modifiers.new("toy edges","BEVEL")
    bevel.width=.006
    bevel.segments=1
    obj.modifiers.new("flat faces","WEIGHTED_NORMAL")
bpy.ops.export_scene.gltf(filepath=sys.argv[sys.argv.index("--")+1],export_format="GLB",export_yup=True,
                          export_apply=True,export_materials="NONE",export_vertex_color="ACTIVE",export_animations=False)

