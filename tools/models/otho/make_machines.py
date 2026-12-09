# Otho's machines and props (OTHO6), built from primitives in Blender. Usage: blender -b -P make_machines.py -- <outdir>
# (or python3.13 with the bpy module). Metres; each piece's origin and facing as its loader expects:
#   cart_otho.glb      the Wind-up Cart, in the old war horse's frame (render/warhorse.js): x across, -y up, -z forward,
#                      units of the war horse (its seat at 'seat'); a wooden cart on two big wheels and a small front
#                      wheel, bronze fittings, a tall post with a hanging counterweight, rope wound round the axle, a
#                      seat cloth in the team colour (material 'team'). Wheels named wheel_* (spun by speed).
#   scorpion_otho.glb  the scorpion: a tripod stand, a turning frame with bronze spring boxes and two arms, a bolt in
#                      the groove; origin on the ground, facing -y (three.js +z).
#   ballista_otho.glb  the Giant Ballista, his prototype: a heavy four-legged stand, a long stock, big bronze-capped
#                      spring frames, a winch at the back, a huge bolt; origin on the ground, facing -y.
#   handballista_otho.glb, hammer_otho.glb, prybar_otho.glb, pole_otho.glb  his props, grip at the origin, long along -y.
import bpy, bmesh, math, sys, os
from mathutils import Vector, Matrix
outdir = sys.argv[-1]

def clear():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
def mat(name, rgb, metal=0, rough=.8):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough; return m
WOOD, DARK, BRONZE, IRON, ROPE, TEAM, BONE = (mat('oak', (.42, .27, .13)), mat('oak_dark', (.25, .15, .07)), mat('bronze', (.62, .42, .16), .8, .35),
    mat('iron', (.3, .3, .32), .7, .5), mat('rope', (.55, .44, .27)), mat('team_cloth', (.85, .85, .85)), mat('bone', (.86, .8, .66)))
def box(name, size, loc, m, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    o.location = loc; o.rotation_euler = rot; me.materials.append(m); return o
def cyl(name, r, depth, loc, m, rot=(0, 0, 0), seg=12, r2=None):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=depth)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; me.materials.append(m); return o
def torus(name, R, r, loc, m, rot=(0, 0, 0)):
    bm = bmesh.new(); segs, ring = 16, 6
    verts = [[bm.verts.new(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b))) for b in [2 * math.pi * j / ring for j in range(ring)]] for a in [2 * math.pi * i / segs for i in range(segs)]]
    for i in range(segs):
        for j in range(ring): bm.faces.new((verts[i][j], verts[(i + 1) % segs][j], verts[(i + 1) % segs][(j + 1) % ring], verts[i][(j + 1) % ring]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; me.materials.append(m); return o
def wheel(name, r, w, loc, parent=None):
    g = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(g); g.location = loc
    rim = torus(name + '_rim', r - .06, .07, (0, 0, 0), WOOD, (0, math.pi / 2, 0)); rim.parent = g
    tyre = torus(name + '_tyre', r - .01, .035, (0, 0, 0), IRON, (0, math.pi / 2, 0)); tyre.parent = g
    hub = cyl(name + '_hub', .13, w, (0, 0, 0), BRONZE, (0, math.pi / 2, 0)); hub.parent = g
    for k in range(8):
        a = k * math.pi / 4; s = box(name + f'_sp{k}', (.05, .06, r - .12), (0, math.sin(a) * (r - .12) / 2, math.cos(a) * (r - .12) / 2), WOOD, (a, 0, 0)); s.parent = g
    if parent: g.parent = parent
    return g
def export(name, empties_ok=True):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=os.path.join(outdir, name), export_format='GLB', export_animations=False, export_apply=True); print('WROTE', name)

# ---------- the Wind-up Cart (old horse frame: x across, -y up, -z forward; the seat about 1.9 up) ----------
clear()
root = bpy.data.objects.new('cart', None); bpy.context.collection.objects.link(root)
def P(x, up, fwd): return (x, -up, -fwd)   # (across, up, forward) -> the frame
def R(rx=0, ry=0, rz=0): return (rx, ry, rz)
bed = box('bed', (1.9, .14, 3.0), P(0, 1.05, 0), WOOD); bed.parent = root
for s in (-1, 1):
    side = box(f'side{s}', (.1, .55, 3.0), P(s * .92, 1.35, 0), DARK); side.parent = root
    for z in (-1.2, 0, 1.2): b = box(f'band{s}{z}', (.13, .58, .08), P(s * .93, 1.35, z), BRONZE); b.parent = root
back = box('back', (1.9, .5, .1), P(0, 1.32, -1.45), DARK); back.parent = root
front = box('front', (1.9, .7, .1), P(0, 1.42, 1.45), DARK); front.parent = root
seat = box('seatbox', (1.2, .3, .7), P(0, 1.45, -.6), WOOD); seat.parent = root
cloth = box('seatcloth', (1.25, .06, .8), P(0, 1.63, -.6), TEAM); cloth.parent = root
rest = box('backrest', (1.2, .7, .08), P(0, 1.95, -1.0), WOOD, R(-.25)); rest.parent = root
axle = cyl('axle', .07, 2.3, P(0, .85, -.7), IRON, R(0, math.pi / 2)); axle.parent = root
rope = cyl('rope', .14, 1.1, P(0, .85, -.7), ROPE, R(0, math.pi / 2), 10); rope.parent = root
for s in (-1, 1): wheel(f'wheel_{"L" if s < 0 else "R"}', .85, .16, P(s * 1.12, .85, -.7), root)
wheel('wheel_F', .45, .12, P(0, .45, 1.25), root)
fork = box('fork', (.4, .5, .12), P(0, .75, 1.25), DARK); fork.parent = root
post = box('post', (.16, 2.6, .16), P(0, 2.4, .55), DARK); post.parent = root
beam = box('beam', (.12, .12, 1.0), P(0, 3.65, .2), DARK); beam.parent = root
pulley = cyl('pulley', .14, .08, P(0, 3.6, -.25), BRONZE, R(0, math.pi / 2)); pulley.parent = root
line = cyl('line', .02, 2.2, P(0, 2.55, -.28), ROPE, R(math.pi / 2), 6); line.parent = root
weight = cyl('weight', .26, .5, P(0, 2.1, -.28), IRON, R(math.pi / 2), 10, .2); weight.parent = root
cap = cyl('postcap', .12, .1, P(0, 3.72, .55), BRONZE, R(math.pi / 2)); cap.parent = root
seatE = bpy.data.objects.new('seat', None); bpy.context.collection.objects.link(seatE); seatE.location = Vector(P(0, 1.68, -.6)); seatE.parent = root
export('cart_otho.glb')

# ---------- the scorpion (origin on the ground, facing -y; about 1.35 m to its frame) ----------
def stand(name, h, spread, legs, scale=1):
    out = []
    for k in range(legs):
        a = k * 2 * math.pi / legs + math.pi / legs
        leg = cyl(f'{name}_leg{k}', .05 * scale, h * 1.08, (math.cos(a) * spread / 2, math.sin(a) * spread / 2, h / 2), DARK, (math.sin(a) * .32, -math.cos(a) * .32, 0), 6); out.append(leg)
    out.append(cyl(f'{name}_hub', .14 * scale, .2 * scale, (0, 0, h), BRONZE))
    return out
def engine(name, L, W, z, scale=1):
    stock = box(f'{name}_stock', (.18 * scale, L, .16 * scale), (0, -L * .15, z), WOOD)
    groove = box(f'{name}_groove', (.05 * scale, L * .95, .03 * scale), (0, -L * .15, z + .09 * scale), DARK)
    head = box(f'{name}_frame', (W * .55, .26 * scale, .36 * scale), (0, -L * .55, z + .05 * scale), WOOD)
    for s in (-1, 1):
        sp = cyl(f'{name}_spring{s}', .1 * scale, .44 * scale, (s * W * .2, -L * .55, z + .05 * scale), BRONZE)
        cap1 = cyl(f'{name}_cap{s}', .13 * scale, .05 * scale, (s * W * .2, -L * .55, z + .29 * scale), BRONZE)
        arm = box(f'{name}_arm{s}', (W * .45, .07 * scale, .07 * scale), (s * W * .45, -L * .52, z + .05 * scale), DARK, (0, 0, s * .32))
        string = cyl(f'{name}_str{s}', .012, math.hypot(W * .65, L * .45), (s * W * .33, -L * .3, z + .05 * scale), ROPE, (math.pi / 2, 0, -s * math.atan2(W * .65, L * .45)), 4)
    bolt = cyl(f'{name}_bolt', .025 * scale, L * .9, (0, -L * .35, z + .14 * scale), BONE, (math.pi / 2, 0, 0), 6)
    tip = cyl(f'{name}_tip', .05 * scale, .16 * scale, (0, -L * .82, z + .14 * scale), IRON, (math.pi / 2, 0, 0), 6, 0)
    winch = cyl(f'{name}_winch', .07 * scale, W * .42, (0, L * .32, z), BRONZE, (0, math.pi / 2, 0), 8)
clear(); stand('sc', 1.05, .9, 3); engine('sc', 1.3, 1.1, 1.2); cl = box('sc_cloth', (.32, .02, .22), (0, .05, .86), TEAM); export('scorpion_otho.glb')
clear(); stand('gb', 1.7, 1.7, 4, 1.8); engine('gb', 2.6, 2.3, 1.95, 1.9)
for s in (-1, 1): box(f'gb_rail{s}', (.1, 2.0, .1), (s * .5, 0, .5), DARK)
box('gb_base', (1.3, 1.3, .12), (0, 0, .06), DARK); cl = box('gb_cloth', (.55, .02, .4), (0, .7, 1.2), TEAM)
export('ballista_otho.glb')

# ---------- props: grip at the origin, long along -y ----------
clear(); engine('hb', .62, .58, 0, .32); box('hb_grip', (.06, .12, .16), (0, .06, -.1), DARK, (.4, 0, 0)); export('handballista_otho.glb')
clear(); cyl('hm_haft', .022, .42, (0, -.16, 0), WOOD, (math.pi / 2, 0, 0), 8); box('hm_head', (.16, .07, .07), (0, -.38, 0), IRON); box('hm_wrap', (.05, .1, .05), (0, .02, 0), DARK); export('hammer_otho.glb')
clear(); cyl('pb_bar', .016, .62, (0, -.24, 0), IRON, (math.pi / 2, 0, 0), 6); box('pb_claw', (.03, .08, .02), (0, -.57, .03), IRON, (.6, 0, 0)); export('prybar_otho.glb')
clear(); cyl('pl_pole', .022, 1.8, (0, -.8, 0), WOOD, (math.pi / 2, 0, 0), 8)
for k in range(5): cyl(f'pl_band{k}', .026, .12, (0, -.25 - k * .32, 0), TEAM if k % 2 else BONE, (math.pi / 2, 0, 0), 8)
cyl('pl_tip', .03, .12, (0, -1.74, 0), IRON, (math.pi / 2, 0, 0), 6, 0); export('pole_otho.glb')
