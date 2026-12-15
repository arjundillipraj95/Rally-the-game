# Otho (Roman Striker, 10 Dec) and his men, the Autootho and the fabri, onto the game's shared (Mixamo) skeleton, as
# hrolf/build_hrolf.py and build_rammer.py. Arjun's Hunyuan models came in the A-pose with nothing in their hands.
# Usage: <captain_anim.glb> <body.glb> <out.blend> <otho|auto|fabri>
# Otho's white cloak (behind him, its edges hanging beside his arms) rides the spine and hips, never an arm.
import bpy, bmesh, sys
from mathutils import Vector, Matrix
KIND = sys.argv[-1]
cap_path, src_path, out = sys.argv[-4:-1]
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
bpy.ops.import_scene.gltf(filepath=cap_path)
arm = bpy.data.objects['Armature']
for o in list(bpy.data.objects):
    if o.type == 'MESH': bpy.data.objects.remove(o)
before = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=src_path)
T = [o for o in bpy.data.objects if o not in before and o.type == 'MESH'][0]
T.name = 'titus'   # (the export and far-figure scripts look for this name)
# their joints (model units: x his left, -y forward, z up, feet at 0), read off the front and side views on a .05 grid
JS = {
 'otho': {'Hips': (0, 0, .48), 'Spine': (0, 0, .54), 'Spine1': (0, 0, .63), 'Spine2': (0, 0, .73), 'Neck': (0, -.01, .93), 'Head': (0, -.02, .965),
     'LeftShoulder': (.06, 0, .85), 'LeftArm': (.14, 0, .80), 'LeftForeArm': (.207, -.005, .664), 'LeftHand': (.245, -.01, .576), 'LeftHandEnd': (.267, -.02, .473),
     'LeftUpLeg': (.06, 0, .45), 'LeftLeg': (.10, -.01, .287), 'LeftFoot': (.12, .02, .11), 'LeftToeBase': (.13, -.08, .02)},
 'auto': {'Hips': (0, 0, .48), 'Spine': (0, 0, .54), 'Spine1': (0, 0, .63), 'Spine2': (0, 0, .73), 'Neck': (0, -.01, .895), 'Head': (0, -.02, .93),
     'LeftShoulder': (.06, 0, .85), 'LeftArm': (.131, 0, .811), 'LeftForeArm': (.196, -.005, .68), 'LeftHand': (.229, -.01, .565), 'LeftHandEnd': (.245, -.02, .45),
     'LeftUpLeg': (.065, 0, .44), 'LeftLeg': (.109, -.01, .325), 'LeftFoot': (.131, .02, .12), 'LeftToeBase': (.14, -.08, .02)},
 'fabri': {'Hips': (0, 0, .47), 'Spine': (0, 0, .53), 'Spine1': (0, 0, .62), 'Spine2': (0, 0, .72), 'Neck': (0, -.01, .925), 'Head': (0, -.02, .96),
     'LeftShoulder': (.06, 0, .84), 'LeftArm': (.131, 0, .795), 'LeftForeArm': (.202, -.005, .675), 'LeftHand': (.229, -.01, .587), 'LeftHandEnd': (.245, -.02, .484),
     'LeftUpLeg': (.06, 0, .44), 'LeftLeg': (.104, -.01, .287), 'LeftFoot': (.125, .02, .11), 'LeftToeBase': (.13, -.08, .02)}}
J = JS[KIND]
for k in list(J):
    if k.startswith('Left'): x, y, z = J[k]; J['Right' + k[4:]] = (-x, y, z)
CAP = {b.name: (b.head_local.copy(), b.tail_local.copy()) for b in arm.data.bones}
FLOOR = -.998
TOP = 1.85      # the helmet's (his hair's) top where Titus's is; the game scales soldiers
HEADTOP = {'otho': 1.122, 'auto': 1.116, 'fabri': 1.122}[KIND]
s = TOP / HEADTOP
off = Vector((CAP['Hips'][0].x, CAP['Hips'][0].y, FLOOR))
W = lambda p: Vector((p[0] * s, p[1] * s, p[2] * s)) + off
print('scale', round(s, 3))

# 1. slim and place the mesh (Otho about 10,000 triangles, as Titus; his men about 6,000)
bpy.context.view_layer.objects.active = T; T.select_set(True)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
me = T.data
bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(me); bm.free()
if KIND != 'otho':
    dec = T.modifiers.new('dec', 'DECIMATE'); dec.ratio = .12; dec.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier='dec')
else:   # (Arjun 15 Dec) the back of his cloak cut more gently: the even 0.2 cut left its hem in long jagged triangles
    back = lambda v: .25 < v.co.z < .9 and v.co.y > 0
    for sel, r in ((lambda v: not back(v), .16), (back, .4)):
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
        for v in me.vertices: v.select = sel(v)
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_mode(type='VERT'); bpy.ops.mesh.decimate(ratio=r); bpy.ops.mesh.quads_convert_to_tris(); bpy.ops.object.mode_set(mode='OBJECT')
me.transform(Matrix.Translation(off) @ Matrix.Scale(s, 4)); me.update()
print('tris', sum(len(p.vertices) - 2 for p in me.polygons))

def model(v): return ((v.co.x - off.x) / s, (v.co.y - off.y) / s, (v.co.z - FLOOR) / s)
# Otho's cloak, found in the A-pose before any binding: behind him (y > .05) from the shoulders down to its hem, and its
# edges hanging beside his arms (clear of the arms and hands, which sit at y < .03)
def segDist(p, a, b):
    a, b, p = Vector(a), Vector(b), Vector(p); d = b - a; t = max(0, min(1, (p - a).dot(d) / max(1e-9, d.dot(d)))); return (a + d * t - p).length
def armDist(p):  # (model units; the left arm: the right is its mirror, p given with |x|)
    ch = [J['LeftArm'], J['LeftForeArm'], J['LeftHand'], J['LeftHandEnd']]
    return min(segDist(p, ch[i], ch[i + 1]) for i in range(3))
CLOAK = set()
for v in T.data.vertices:
    if KIND != 'otho': break
    x, y, z = model(v); ax = abs(x)
    if z < .28 or z > .86: continue
    if ax < .13: c = y > (.09 if z < .42 else .05 if z < .75 else .07)   # (Arjun 15 Dec: low down, the backs of his calves are not cloak)
    else: c = ax < .26 and y > -.07 and z < .78 and armDist((ax, y, z)) > .055   # (its edges beside his arms: anything not the arm itself)
    if c: CLOAK.add(v.index)
print('cloak (A-pose)', len(CLOAK))
# (Arjun 15 Dec) his back and tunic under the cloak pushed in toward his spine, so in his stances they never poke
# through the cloak as brown streaks (the cloak covers them; nothing seen changes)
if KIND == 'otho':
    from mathutils import kdtree   # the cloak's inner face too: every vertex within 2 cm of it (behind him) rides with it,
    for _ in range(3):              # so its two faces never cross and show the inside as brown streaks
        kd = kdtree.KDTree(len(CLOAK))
        for vi in CLOAK: kd.insert(T.data.vertices[vi].co, vi)
        kd.balance(); add = set()
        for v in T.data.vertices:
            if v.index in CLOAK: continue
            x, y, z = model(v)
            if z > .3 and y > 0 and armDist((abs(x), y, z)) > .05 and kd.find(v.co)[2] < .02 * s: add.add(v.index)
        CLOAK |= add; print('cloak grown by', len(add))
    nin = 0
    for v in T.data.vertices:
        if v.index in CLOAK: continue
        x, y, z = model(v); ax = abs(x)
        if .36 < z < .84 and ax < .23 and y > -.01 and armDist((ax, y, z)) > .06:
            v.co.y = off.y + (y * .35 - .01) * s; nin += 1
    print('body under the cloak pushed in', nin)
def cloak_weights(obj):
    G_ = {g.name: g for g in obj.vertex_groups}
    for vi in CLOAK:
        v = obj.data.vertices[vi]; z = model(v)[2]
        for g in list(v.groups): obj.vertex_groups[g.group].remove([vi])
        t = max(0, min(1, (z - .45) / (.84 - .45)))
        if z > .45: pairs = [('Spine2', .2 + .6 * t), ('Spine1', .3 - .1 * t), ('Hips', .5 - .5 * t)]
        else:   # (Arjun 15 Dec) low down the cloak follows his thighs a little, so a leg set back never pokes through it
            w = .25 * max(0, min(1, (.45 - z) / .15)); x = model(v)[0]; l = w * max(0, min(1, .5 + x / .3))
            pairs = [('Hips', 1 - w), ('LeftUpLeg', l), ('RightUpLeg', w - l)]
        for n_, w_ in pairs:
            if w_ > 0: G_[n_].add([vi], w_, 'REPLACE')

def set_bones(a, pos, arm_dirs):
    bpy.context.view_layer.objects.active = a; bpy.ops.object.mode_set(mode='EDIT')
    eb = a.data.edit_bones
    for b in eb: b.use_connect = False
    for b in eb:
        h0, t0 = CAP[b.name]; h = pos[b.name]
        roll = b.roll; b.head = h; b.tail = arm_dirs.get(b.name, h + (t0 - h0)); b.roll = roll
    bpy.ops.object.mode_set(mode='OBJECT')

# 2. the A-pose skeleton: her joints, arms down her arms; bind, then lift the arms to the T-pose
if arm.animation_data: arm.animation_data.action = None
for pb in arm.pose.bones: pb.matrix_basis.identity()
armA = arm.copy(); armA.data = arm.data.copy(); armA.animation_data_clear(); bpy.context.collection.objects.link(armA)
for pb in armA.pose.bones: pb.matrix_basis.identity()
posA = {n: W(J[n]) for n in CAP}
chain = {'Arm': 'ForeArm', 'ForeArm': 'Hand', 'Hand': 'HandEnd'}
tailsA = {side + a_: W(J[side + b_]) for side in ('Left', 'Right') for a_, b_ in chain.items()}
set_bones(armA, posA, tailsA)
def bind(a):
    for o in bpy.context.selected_objects: o.select_set(False)
    T.select_set(True); a.select_set(True); bpy.context.view_layer.objects.active = a
    bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    print('unweighted verts', sum(1 for v in T.data.vertices if len(v.groups) == 0), 'of', len(T.data.vertices))
bind(armA)
cloak_weights(T)
bpy.context.view_layer.objects.active = armA; bpy.ops.object.mode_set(mode='POSE')
for side in ('Left', 'Right'):
    for name in (side + 'Arm', side + 'ForeArm', side + 'Hand'):
        pb = armA.pose.bones[name]; bpy.context.view_layer.update()
        cur = (pb.tail - pb.head).normalized(); h0, t0 = CAP[name]; want = (t0 - h0).normalized()
        R = cur.rotation_difference(want).to_matrix().to_4x4(); M = pb.matrix.copy(); loc = M.to_translation()
        pb.matrix = Matrix.Translation(loc) @ R @ Matrix.Translation(-loc) @ M; bpy.context.view_layer.update()
bpy.ops.object.mode_set(mode='OBJECT')
bpy.context.view_layer.objects.active = T
mod = [m for m in T.modifiers if m.type == 'ARMATURE'][0]; bpy.ops.object.modifier_apply(modifier=mod.name)
T.parent = None; T.vertex_groups.clear(); bpy.data.objects.remove(armA)

# 3. the game skeleton: joints moved into her (T-pose arms), directions as the captain's
pos = dict(posA)
for side in ('Left', 'Right'):
    p = pos[side + 'Arm']
    for a_, b_ in (('Arm', 'ForeArm'), ('ForeArm', 'Hand')):
        L = (W(J[side + b_]) - W(J[side + a_])).length; h0, t0 = CAP[side + a_]
        p = p + (t0 - h0).normalized() * L; pos[side + b_] = p
set_bones(arm, pos, {})
bind(arm)

# her model-space coordinates of a (placed) vertex
mx = lambda v: (v.co.x - off.x) / s
my = lambda v: (v.co.y - off.y) / s
mz = lambda v: (v.co.z - FLOOR) / s
G = {g.name: g for g in T.vertex_groups}
def setw(vi, pairs):
    v = T.data.vertices[vi]
    for g in list(v.groups): T.vertex_groups[g.group].remove([vi])
    for name, wt in pairs: G[name].add([vi], wt, 'REPLACE')


# 5. Otho's cloak (found in the A-pose) rides the spine and hips; the drape round his neck the neck and spine
cloak_weights(T)
blue = CLOAK
# (Arjun 15 Dec) nothing behind him hangs off an arm: auto-weights had tied cloak edges to the arms, and with the
# crossbow raised they tore out of the cloak as long slivers
if KIND == 'otho':
    ARMB = {gi for gi, g in enumerate(T.vertex_groups) if any(k in g.name for k in ('Shoulder', 'Arm', 'Hand'))}; na = 0
    for v in T.data.vertices:
        x, y, z = mx(v), my(v), mz(v)
        if not (.28 < z < .86 and y > .04 and abs(x) < .32): continue
        if v.index not in CLOAK and armDist((abs(x), y, z)) < .045 and y < .03: continue   # (the arm itself)
        gs = [(g.group, g.weight) for g in v.groups]; bad = [gi for gi, w in gs if gi in ARMB and w > 0]
        if not bad: continue
        keep = [(gi, w) for gi, w in gs if gi not in ARMB]; tot = sum(w for _, w in keep)
        for gi in bad: T.vertex_groups[gi].remove([v.index])
        if tot > 1e-3:
            for gi, w in keep: T.vertex_groups[gi].add([v.index], w / tot, 'REPLACE')
        else: G['Spine2'].add([v.index], 1, 'REPLACE')
        na += 1
    print('arm weights taken off behind him', na)

# 6. legs: smooth the knee and thigh weights (the baggy trousers), then the greave rigid on the shin, sandal on the foot
bpy.ops.object.select_all(action='DESELECT'); T.select_set(True); bpy.context.view_layer.objects.active = T
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
for v in T.data.vertices:
    z = mz(v); v.select = v.index not in blue and J['LeftLeg'][2] - .05 < z < .50
bpy.ops.object.mode_set(mode='WEIGHT_PAINT'); T.data.use_paint_mask_vertex = True
bpy.ops.object.vertex_group_smooth(group_select_mode='ALL', factor=.5, repeat=6, expand=0)
bpy.ops.object.vertex_group_limit_total(group_select_mode='ALL', limit=4)
bpy.ops.object.vertex_group_normalize_all(group_select_mode='ALL', lock_active=False)
T.data.use_paint_mask_vertex = False; bpy.ops.object.mode_set(mode='OBJECT')
nk = {'shin': 0, 'foot': 0}
for v in T.data.vertices:
    if v.index in blue: continue
    z = mz(v); x = mx(v); side = 'Left' if x > 0 else 'Right'
    if abs(x) > .27 or z > .5: continue
    if z < .07:
        setw(v.index, [(side + 'Foot', .55), (side + 'ToeBase', .45)] if my(v) < -.05 else [(side + 'Foot', 1)]); nk['foot'] += 1
    elif .10 < z < .20 and abs(x) > .05:
        setw(v.index, [(side + 'Leg', 1)]); nk['shin'] += 1
# a leg never follows the other leg
LEGB = ('UpLeg', 'Leg', 'Foot', 'ToeBase'); gname = {g.index: g.name for g in T.vertex_groups}; cut = 0
for v in T.data.vertices:
    x = mx(v)
    if abs(x) < .03: continue
    far = 'Right' if x > 0 else 'Left'
    gs = [(g.group, g.weight) for g in v.groups]
    bad = [gi for gi, w in gs if gname[gi].startswith(far) and gname[gi][len(far):] in LEGB]
    if not bad: continue
    keep = [(gi, w) for gi, w in gs if gi not in bad]; tot = sum(w for _, w in keep)
    for gi in bad: T.vertex_groups[gi].remove([v.index])
    if tot > 1e-4:
        for gi, w in keep: T.vertex_groups[gi].add([v.index], w / tot, 'REPLACE')
    else: G['Hips'].add([v.index], 1, 'REPLACE')
    cut += 1
print('cross-leg weights removed', cut, 'reweighted', nk)
# the team colour, marked for the export: Otho's and the fabri's red trim is found by colour there; the Autootho's red
# skirt (pteruges) between the belt and the thighs is marked here
XT = T.vertex_groups.new(name='XCLOAK')
if KIND == 'otho': XT.add(list(CLOAK), 1, 'REPLACE')   # (his cloak: its hem gets the faction border in the export)
if KIND == 'auto': XT.add([v.index for v in T.data.vertices if .40 < mz(v) < .56 and abs(mx(v)) < .2], 1, 'REPLACE')
bpy.ops.wm.save_as_mainfile(filepath=out)
print('SAVED', out)
