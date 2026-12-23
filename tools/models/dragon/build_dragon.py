# (DRAGON1) the god dragon, from Arjun's Hunyuan GLB (23 Dec 2026; the original is on his Mac, 39 MB): slimmed, 27 bones of
# its own, 1024 textures and one mask (red: belly, horns and claws; green: the wings' skin; blue: what glows: eyes, mouth and
# the seams between the belly plates). The body stays stone grey: the game gives it its god's colours (render/dragon.js).
# It stands facing +z in the game, paws at 0, its own size (.5 to its horns, 1.14 long).
# Usage: python3 build_dragon.py <hunyuan.glb> <out.glb> [triangles, 18000] [texture size, 1024]
import bpy, bmesh, sys, numpy as np, cv2
from mathutils import Vector
A = sys.argv[1:]; src, out = A[0], A[1]; TRIS = int(A[2]) if len(A) > 2 else 18000; TX = int(A[3]) if len(A) > 3 else 1024
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
H = [o for o in bpy.data.objects if o.type == 'MESH'][0]; H.name = 'dragon'
bpy.context.view_layer.objects.active = H; H.select_set(True)
mw = H.matrix_world.copy(); H.parent = None; H.matrix_world = mw
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in [o for o in bpy.data.objects if o != H]: bpy.data.objects.remove(o)
bm = bmesh.new(); bm.from_mesh(H.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(H.data); bm.free()
me = H.data
imgs = {('n' if 'normal' in i.name else 'm' if 'metal' in i.name else 'c'): i for i in bpy.data.images if i.size[0]}
def pix(im, n):
    c = im.copy(); c.scale(n, n); a = np.empty(n * n * 4, np.float32); c.pixels.foreach_get(a); bpy.data.images.remove(c); return a.reshape(n, n, 4)
# where each texel lies on the body, so parts can be found by place and colour
M = 1024; col = pix(imgs['c'], M); pos = np.full((M, M, 3), 9, np.float32); uv = me.uv_layers.active.data
for p in me.polygons:
    L = list(p.loop_indices)[:3]; U = np.array([uv[i].uv[:] for i in L]) * M; V = np.array([me.vertices[me.loops[i].vertex_index].co[:] for i in L])
    x0, y0 = np.floor(U.min(0)).astype(int) - 1; x1, y1 = np.ceil(U.max(0)).astype(int) + 1; x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, M - 1), min(y1, M - 1)
    if x1 <= x0 or y1 <= y0: continue
    gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5); d = (U[1, 1] - U[2, 1]) * (U[0, 0] - U[2, 0]) + (U[2, 0] - U[1, 0]) * (U[0, 1] - U[2, 1])
    if abs(d) < 1e-9: continue
    a = ((U[1, 1] - U[2, 1]) * (gx - U[2, 0]) + (U[2, 0] - U[1, 0]) * (gy - U[2, 1])) / d; b = ((U[2, 1] - U[0, 1]) * (gx - U[2, 0]) + (U[0, 0] - U[2, 0]) * (gy - U[2, 1])) / d; c = 1 - a - b
    k = (a > -.6) & (b > -.6) & (c > -.6); q = a[..., None] * V[0] + b[..., None] * V[1] + c[..., None] * V[2]; pos[y0:y1 + 1, x0:x1 + 1][k] = q[k]
r, g, b = col[..., 0], col[..., 1], col[..., 2]; X, Y, Z = np.abs(pos[..., 0]), pos[..., 1], pos[..., 2]; lum = (r + g + b) / 3
on = pos[..., 0] < 5; warm = np.clip((r - b) / np.maximum(lum, .05) * 6 - .35, 0, 1) * on
wing = on & (X > .1) & (Z > .19); skin = warm * wing; pale = warm * (~wing)
mouth = on & (r > g * 1.7) & (r > .2) & (Y < -.14) & (Z > .36)
eye = on & (((X - .026) / .008) ** 2 + ((Y + .213) / .011) ** 2 + ((Z - .4565) / .006) ** 2 < 1)
near = cv2.GaussianBlur(lum, (0, 0), 9); belly = on & (X < .062) & (Y < .05) & (Z > .11) & (Z < .4) & (warm > .1)
seam = np.clip((near * .86 - lum) / np.maximum(near, .05) * 5, 0, 1) * belly
glow = np.clip(cv2.GaussianBlur(np.maximum(np.maximum(seam, mouth * .8), eye * 1.).astype(np.float32), (0, 0), 1.1) * 1.3, 0, 1)
print('texels: pale', int((pale > .5).sum()), 'skin', int((skin > .5).sum()), 'mouth', int(mouth.sum()), 'eye', int(eye.sum()), 'seam', int((seam > .4).sum()))
d = H.modifiers.new('d', 'DECIMATE'); d.ratio = TRIS / max(1, len(me.polygons)); d.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d'); me = H.data
# bones: [head, tail, parent]; ahead is minus y here (the game's +z)
def J(x, y, z): return Vector((x, y, z))
B = {'body': (J(0, .13, .19), J(0, .01, .2), None), 'chest': (J(0, .01, .2), J(0, -.11, .26), 'body'), 'neck1': (J(0, -.09, .28), J(0, -.105, .35), 'chest'), 'neck2': (J(0, -.105, .35), J(0, -.115, .42), 'neck1'),
     'head': (J(0, -.115, .42), J(0, -.24, .445), 'neck2'), 'jaw': (J(0, -.165, .408), J(0, -.23, .378), 'head'),
     'tail1': (J(0, .16, .185), J(0, .34, .165), 'body'), 'tail2': (J(0, .34, .165), J(0, .52, .145), 'tail1'), 'tail3': (J(0, .52, .145), J(0, .7, .145), 'tail2'), 'tail4': (J(0, .7, .145), J(0, .87, .175), 'tail3')}
for s, x in (('L', 1), ('R', -1)):
    B['leg_front' + s] = (J(.08 * x, -.115, .23), J(.085 * x, -.085, .15), 'chest'); B['knee_front' + s] = (J(.085 * x, -.085, .15), J(.085 * x, -.14, .05), 'leg_front' + s); B['paw_front' + s] = (J(.085 * x, -.14, .05), J(.1 * x, -.205, .012), 'knee_front' + s)
    B['leg_back' + s] = (J(.07 * x, .11, .2), J(.09 * x, .085, .115), 'body'); B['knee_back' + s] = (J(.09 * x, .085, .115), J(.09 * x, .205, .1), 'leg_back' + s); B['paw_back' + s] = (J(.09 * x, .205, .1), J(.12 * x, .16, .012), 'knee_back' + s)
    B['arm' + s] = (J(.075 * x, -.065, .285), J(.21 * x, -.025, .312), 'chest'); B['fore' + s] = (J(.21 * x, -.025, .312), J(.247 * x, -.1, .447), 'arm' + s)
    B['tip' + s] = (J(.247 * x, -.1, .447), J(.515 * x, .025, .28), 'fore' + s); B['fin' + s] = (J(.25 * x, -.09, .43), J(.36 * x, .09, .205), 'fore' + s)
ad = bpy.data.armatures.new('rig'); arm = bpy.data.objects.new('rig', ad); bpy.context.collection.objects.link(arm); bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
for n, (h, t, p) in B.items():
    e = ad.edit_bones.new(n); e.head, e.tail = h, t; e.roll = 0
    if p: e.parent = ad.edit_bones[p]
bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.object.select_all(action='DESELECT'); H.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active = arm
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
G = H.vertex_groups; ix = {g.index: g.name for g in G}; bad = 0
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))
WINGS = ('arm', 'fore', 'tip', 'fin')
def seg(p, h, t):
    d = t - h; k = min(1, max(0, (p - h).dot(d) / d.dot(d))); return (p - h - d * k).length
for v in me.vertices:
    x, y, z = v.co; w = {ix[q.group]: q.weight for q in v.groups if q.weight > .001}; s = 'L' if x > 0 else 'R'
    if abs(x) > .125 and z > .185: # the wings by hand: by distance to their own bones, smoothly, so the skin stretches between the fingers
        w = {n + s: 1 / (.012 + seg(v.co, *B[n + s][:2])) ** 3 for n in WINGS}
        k = ss(.125, .17, abs(x)); t = sum(w.values()); w = {n: a / t for n, a in w.items()}
        if k < 1: w = {n: a * k for n, a in w.items()}; w['arm' + s] = w.get('arm' + s, 0) + 1 - k
    elif not w: bad += 1; w = {min(B, key=lambda n: seg(v.co, *B[n][:2])): 1}
    else: w = {n: a for n, a in w.items() if not n.startswith(('fore', 'tip', 'fin'))} or {'chest': 1}
    line = .418 + (y + .2) * -.15
    j = (1 - ss(-.176, -.158, y)) * (1 - ss(line - .003, line + .003, z)) if y < -.155 and abs(x) < .06 and z > .36 else 0
    rest = {k: a for k, a in w.items() if k != 'jaw'}
    if y < -.15 and z > .37 or z > .44 and abs(x) < .1: rest = {'head': 1}
    top = sorted(rest.items(), key=lambda q: -q[1])[:3 if j else 4]; t = sum(a for _, a in top); new = {k: a / t * (1 - j) for k, a in top}
    if j > 0: new['jaw'] = j
    for g_ in G: g_.remove([v.index])
    for k, a in new.items():
        if a > .001: G[k].add([v.index], a, 'REPLACE')
print('vertices the bones could not reach', bad)
def image(name, a, data=False):
    n = a.shape[0]; im = bpy.data.images.new(name, n, n, is_data=data); im.pixels.foreach_set(np.ascontiguousarray(a, np.float32).ravel()); im.file_format = 'JPEG'; im.pack(); return im
c1 = pix(imgs['c'], TX); c1[..., 3] = 1; n1 = pix(imgs['n'], TX); n1[..., 3] = 1
e1 = np.ones((M, M, 4), np.float32); e1[..., 0] = pale; e1[..., 1] = skin; e1[..., 2] = glow; e1 = cv2.resize(e1, (TX // 2, TX // 2), interpolation=cv2.INTER_AREA)
m = bpy.data.materials.new('dragon'); m.use_nodes = True; nt = m.node_tree; P = nt.nodes['Principled BSDF']
def tex(im, data=False):
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = im
    if data: t.image.colorspace_settings.name = 'Non-Color'
    return t
nt.links.new(tex(image('dragon_col', c1)).outputs[0], P.inputs['Base Color']); nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(tex(image('dragon_nrm', n1, True), True).outputs[0], nm.inputs['Color']); nt.links.new(nm.outputs[0], P.inputs['Normal'])
nt.links.new(tex(image('dragon_mask', e1)).outputs[0], P.inputs['Emission Color']); P.inputs['Emission Strength'].default_value = 1; P.inputs['Metallic'].default_value = 0; P.inputs['Roughness'].default_value = .7
me.materials.clear(); me.materials.append(m)
for p in me.polygons: p.material_index = 0; p.use_smooth = True
bpy.ops.object.select_all(action='DESELECT'); H.select_set(True); arm.select_set(True)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_animations=False, export_image_format='JPEG', export_jpeg_quality=86, export_skins=True)
print('WROTE', out, len(me.polygons), 'triangles', len(me.vertices), 'vertices')
