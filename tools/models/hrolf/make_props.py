# Hrolf's pieces, as sigrun/make_axe.py: metres, origin at the grip (the axe: his right hand), long along three.js +z
# (Blender -y), the edge facing +x, the flat facing z. Usage: <outdir>
#   axe_hrolf.glb   the long two-handed Dane axe: ash haft with leather wraps and an iron butt cap, a wide crescent head
#                   with a notch in its bright edge (from his concept sheet). Grip: right hand; the haft runs .32 m past it
#                   to the butt (his left hand) and about 1 m ahead to the head.
#   horn_hrolf.glb  his ram-horn of mead: a curved horn, ivory with a gold rim and tip; origin at its middle (on his belt,
#                   or in his left hand for A Round for the Table).
#   ram_hrolf.glb   the rammers' log: 2.6 m of oak, an iron cap and bands at the front (Blender -y), two rope handles on
#                   each side; origin at its middle, at the carriers' hand height.
import bpy, bmesh, math, sys, os
from mathutils import Vector, Matrix
outdir = sys.argv[-1]

def clear():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
def mat(name, rgb, metal, rough):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough; return m
def obj(name, bm, m, smooth=False):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); me.materials.append(m); return o
def cyl(name, y0, y1, r0, r1, m, seg=8, x=0, z=0):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r0, radius2=r1, depth=abs(y1 - y0))
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(-math.pi / 2 if y1 > y0 else math.pi / 2, 3, 'X'))
    for v in bm.verts: v.co.y += (y0 + y1) / 2; v.co.x += x; v.co.z += z
    return obj(name, bm, m, True)
def plate(name, outline, T, m):
    bm = bmesh.new()
    top = [bm.verts.new((x, y, T)) for x, y in outline]; bot = [bm.verts.new((x, y, -T)) for x, y in outline]
    bm.faces.new(top); bm.faces.new(bot[::-1]); n = len(outline)
    for i in range(n): bm.faces.new((top[i], top[(i + 1) % n], bot[(i + 1) % n], bot[i]))
    bmesh.ops.triangulate(bm, faces=bm.faces[:]); return obj(name, bm, m)
def export(name):
    print(name, 'TRIS', sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'))
    bpy.ops.export_scene.gltf(filepath=os.path.join(outdir, name), export_format='GLB'); print('WROTE', name)

IRON, EDGE = mat('iron', (.30, .31, .33), .85, .45), mat('edge', (.78, .80, .83), .95, .22)
WOOD, LEATHER, GOLD = mat('ash', (.45, .30, .16), 0, .8), mat('leather', (.24, .13, .06), 0, .9), mat('gold', (.80, .58, .22), .9, .35)

# 1. the Dane axe
clear()
cyl('haft', .32, -1.0, .019, .017, WOOD)
cyl('butt', .345, .31, .023, .021, IRON)
for i, (a, b) in enumerate(((.26, .14), (.08, -.08), (-.30, -.36), (-.62, -.68))):
    cyl('wrap%d' % i, a, b, .022, .022, LEATHER)
T = .009
head = [(-.025, -.865), (-.025, -.99), (.03, -1.0), (.07, -.99), (.12, -1.025), (.17, -1.06), (.205, -1.055), (.222, -1.005),
        (.23, -.945), (.226, -.905), (.208, -.895), (.224, -.872), (.218, -.82), (.204, -.77), (.188, -.735), (.16, -.75),
        (.11, -.80), (.07, -.85), (.03, -.87)]       # (the eye round the haft, the crescent's horns up and down, the notch)
plate('head', head, T, IRON)
edge = [(.205, -1.055), (.222, -1.005), (.23, -.945), (.226, -.905)], [(.224, -.872), (.218, -.82), (.204, -.77), (.188, -.735)]
for k, e in enumerate(edge):
    bm = bmesh.new(); vs = []
    for x, y in e:
        vs.append((bm.verts.new((x - .016, y, T * 1.05)), bm.verts.new((x + .006, y, 0)), bm.verts.new((x - .016, y, -T * 1.05))))
    for a, b in zip(vs, vs[1:]):
        bm.faces.new((a[0], b[0], b[1], a[1])); bm.faces.new((a[1], b[1], b[2], a[2]))
    obj('edge%d' % k, bm, EDGE)
cyl('cap', -.995, -1.02, .02, .016, IRON)
export('axe_hrolf.glb')

# 2. the drinking horn: rings along a curve (a quarter turn), wide at the mouth, a gold rim and a gold tip
clear()
IVORY = mat('ivory', (.86, .80, .66), 0, .5)
N, SEG, L, R = 14, 8, .36, .26
bm = bmesh.new(); rings = []
for i in range(N + 1):
    t = i / N; a = t * L / R                                  # (along the arc)
    c = Vector((R * (1 - math.cos(a)), -R * math.sin(a), 0)); tang = Vector((math.sin(a), -math.cos(a), 0))
    nrm = Vector((math.cos(a), math.sin(a), 0)); bi = Vector((0, 0, 1)); r = .045 * (1 - t) + .007 * t
    rings.append([bm.verts.new(c + r * (math.cos(2 * math.pi * k / SEG) * nrm + math.sin(2 * math.pi * k / SEG) * bi)) for k in range(SEG)])
for a, b in zip(rings, rings[1:]):
    for k in range(SEG): bm.faces.new((a[k], a[(k + 1) % SEG], b[(k + 1) % SEG], b[k]))
bm.faces.new(rings[-1][::-1])
mid = Vector((R * (1 - math.cos(L / R / 2)), -R * math.sin(L / R / 2), 0))
for v in bm.verts: v.co -= mid
obj('horn', bm, IVORY, True)
bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=False, segments=SEG, radius1=.048, radius2=.046, depth=.02)
bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, 'X'))
for v in bm.verts: v.co -= mid
obj('rim', bm, GOLD, True)
a = L / R; tip = Vector((R * (1 - math.cos(a)), -R * math.sin(a), 0)) - mid
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=6, v_segments=4, radius=.012)
for v in bm.verts: v.co += tip
obj('tip', bm, GOLD, True)
export('horn_hrolf.glb')

# 3. the ram: an oak log with an iron cap and bands at the front, rope handles on both sides
clear()
OAK, ROPE = mat('oak', (.36, .25, .15), 0, .85), mat('rope', (.62, .52, .34), 0, .95)
cyl('log', 1.3, -1.25, .12, .13, OAK, seg=10)
cyl('cap', -1.22, -1.40, .145, .10, IRON, seg=10)
for i, y in enumerate((-1.08, -.85, .95)):
    cyl('band%d' % i, y + .04, y - .04, .138, .138, IRON, seg=10)
for i, y in enumerate((-.45, .45)):                         # (where each man holds it, one each side of the log)
    for side in (-1, 1):
        bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=False, segments=6, radius1=.075, radius2=.075, depth=.03)
        for v in bm.verts: v.co.x, v.co.z = v.co.x * .9, v.co.z
        bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, 'Y'))
        for v in bm.verts: v.co.x += side * .16; v.co.y += y; v.co.z -= .06
        obj('rope%d%d' % (i, side > 0), bm, ROPE, True)
export('ram_hrolf.glb')
