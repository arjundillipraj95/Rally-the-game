# (HOUND1) the Gatehound, from Arjun's Hunyuan GLB (23 Dec 2026; the original is on his Mac, 39 MB): slimmed, its back half
# filled out and its muzzle a touch longer, 19 bones of its own, 1024 textures, and a mask of its scars and eyes that the
# game lights in its rage. It stands facing +z in the game, paws at 0, its own size (render/hound.js scales it).
# Usage: python3 build_hound.py <hunyuan.glb> <out.glb> [triangles, 11000] [texture size, 1024]
import bpy, bmesh, sys, math, numpy as np
from mathutils import Vector
A = sys.argv[1:]; src, out = A[0], A[1]; TRIS = int(A[2]) if len(A) > 2 else 11000; TX = int(A[3]) if len(A) > 3 else 1024
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
H = [o for o in bpy.data.objects if o.type == 'MESH'][0]; H.name = 'hound'
bpy.context.view_layer.objects.active = H; H.select_set(True)
mw = H.matrix_world.copy(); H.parent = None; H.matrix_world = mw
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in [o for o in bpy.data.objects if o != H]: bpy.data.objects.remove(o)
bm = bmesh.new(); bm.from_mesh(H.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(H.data); bm.free()
me = H.data
# the scars and eyes, found on the full mesh: where each texel lies on the body, and its colour
imgs = {('n' if 'normal' in i.name else 'm' if 'metal' in i.name else 'c'): i for i in bpy.data.images if i.size[0]}
def pix(im, n):
    c = im.copy(); c.scale(n, n); a = np.empty(n * n * 4, np.float32); c.pixels.foreach_get(a); bpy.data.images.remove(c); return a.reshape(n, n, 4)
M = 1024; col = pix(imgs['c'], M); pos = np.zeros((M, M, 3), np.float32); uv = me.uv_layers.active.data
import cv2
for p in me.polygons:
    L = list(p.loop_indices)[:3]; U = np.array([uv[i].uv[:] for i in L]) * M; V = np.array([me.vertices[me.loops[i].vertex_index].co[:] for i in L])
    x0, y0 = np.floor(U.min(0)).astype(int) - 1; x1, y1 = np.ceil(U.max(0)).astype(int) + 1; x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, M - 1), min(y1, M - 1)
    if x1 <= x0 or y1 <= y0: continue
    gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5); d = (U[1, 1] - U[2, 1]) * (U[0, 0] - U[2, 0]) + (U[2, 0] - U[1, 0]) * (U[0, 1] - U[2, 1])
    if abs(d) < 1e-9: continue
    a = ((U[1, 1] - U[2, 1]) * (gx - U[2, 0]) + (U[2, 0] - U[1, 0]) * (gy - U[2, 1])) / d; b = ((U[2, 1] - U[0, 1]) * (gx - U[2, 0]) + (U[0, 0] - U[2, 0]) * (gy - U[2, 1])) / d; c = 1 - a - b
    k = (a > -.6) & (b > -.6) & (c > -.6); q = a[..., None] * V[0] + b[..., None] * V[1] + c[..., None] * V[2]; pos[y0:y1 + 1, x0:x1 + 1][k] = q[k]
r, g, b = col[..., 0], col[..., 1], col[..., 2]; X, Y, Z = np.abs(pos[..., 0]), pos[..., 1], pos[..., 2]; lum = (r + g + b) / 3
body = (Y > -.235) & (Y < .34) & (Z > .2); face = (Y < -.3) & (Y > -.40) & (Z > .468) & (X > .008)
scar = (r > b * 1.12) & (r > g * 1.17) & (lum > .27) & (body | (face & (Y > -.392)))
eye = (Y < -.325) & (Y > -.375) & (Z > .488) & (Z < .512) & (X > .018) & (r > b * 1.7) & (r > .3)
mask = cv2.GaussianBlur(((scar * .8 + eye * 1.) > 0).astype(np.float32), (0, 0), 1.6); mask = np.clip(mask * 1.7 - .25, 0, 1)
print('scar texels', int(scar.sum()), 'eye', int(eye.sum()))
# shape: the back half fuller, the muzzle longer
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))
for v in me.vertices:
    x, y, z = v.co
    k = ss(.02, .2, y) * (1 - ss(.36, .46, y)); v.co.x = x * (1 + .16 * k * ss(.12, .24, z)); v.co.z = z + .012 * k * ss(.33, .42, z)
    if y < -.335: v.co.y = -.335 + (y + .335) * 1.16
d = H.modifiers.new('d', 'DECIMATE'); d.ratio = TRIS / max(1, len(me.polygons)); d.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d'); me = H.data
# bones: [head, tail, parent], y ahead is minus here (the game's +z)
def J(x, y, z): return Vector((x, y, z))
B = {'body': (J(0, .24, .34), J(0, .04, .34), None), 'chest': (J(0, .04, .34), J(0, -.16, .36), 'body'), 'neck': (J(0, -.16, .4), J(0, -.27, .47), 'chest'), 'head': (J(0, -.27, .47), J(0, -.42, .48), 'neck'),
     'jaw': (J(0, -.305, .45), J(0, -.375, .4), 'head'), 'tail1': (J(0, .32, .38), J(0, .5, .33), 'body'), 'tail2': (J(0, .5, .33), J(0, .72, .37), 'tail1')}
for s, x in (('L', 1), ('R', -1)):
    B['leg_front' + s] = (J(.095 * x, -.17, .3), J(.108 * x, -.165, .19), 'chest'); B['knee_front' + s] = (J(.108 * x, -.165, .19), J(.13 * x, -.205, .075), 'leg_front' + s); B['paw_front' + s] = (J(.13 * x, -.205, .075), J(.135 * x, -.29, .02), 'knee_front' + s)
    B['leg_back' + s] = (J(.09 * x, .26, .33), J(.11 * x, .225, .2), 'body'); B['knee_back' + s] = (J(.11 * x, .225, .2), J(.125 * x, .355, .155), 'leg_back' + s); B['paw_back' + s] = (J(.125 * x, .355, .155), J(.13 * x, .34, .02), 'knee_back' + s)
ad = bpy.data.armatures.new('rig'); arm = bpy.data.objects.new('rig', ad); bpy.context.collection.objects.link(arm); bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
for n, (h, t, p) in B.items():
    e = ad.edit_bones.new(n); e.head, e.tail = h, t; e.roll = 0
    if p: e.parent = ad.edit_bones[p]
bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.object.select_all(action='DESELECT'); H.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active = arm
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
G = H.vertex_groups; ix = {g.index: g.name for g in G}; bad = 0
# the jaw by hand: below the mouth's line, ahead of its corner; nothing else pulls on it, and it pulls on nothing else
for v in me.vertices:
    x, y, z = v.co; w = {ix[q.group]: q.weight for q in v.groups if q.weight > .001}
    if not w: bad += 1; w = {'body': 1}
    line = .45 + (y + .335) * .4375 / 1.16 if y < -.335 else .45 + (y + .335) * .1
    j = (1 - ss(-.332, -.308, y)) * (1 - ss(line - .004, line + .002, z)) if y < -.305 and abs(x) < .06 else 0
    rest = {k: a for k, a in w.items() if k != 'jaw'}
    if y < -.325: rest = {'head': 1}
    if y < -.2 and z > .3 and not any(k.startswith(('neck', 'head', 'chest')) for k in rest): rest = {'neck': 1}
    top = sorted(rest.items(), key=lambda q: -q[1])[:3]; t = sum(a for _, a in top); new = {k: a / t * (1 - j) for k, a in top}
    if j > 0: new['jaw'] = j
    for g in G: g.remove([v.index])
    for k, a in new.items():
        if a > .001: G[k].add([v.index], a, 'REPLACE')
print('vertices the bones could not reach', bad)
def image(name, a, q='JPEG', data=False):
    n = a.shape[0]; im = bpy.data.images.new(name, n, n, is_data=data); im.pixels.foreach_set(np.ascontiguousarray(a, np.float32).ravel()); im.file_format = q; im.pack(); return im
def srgb(a): return a
c1 = pix(imgs['c'], TX); c1[..., :3] = np.clip(c1[..., :3] * 1.12, 0, 1); c1[..., 3] = 1; n1 = pix(imgs['n'], TX); n1[..., 3] = 1
e1 = np.zeros((M, M, 4), np.float32); e1[..., 0] = e1[..., 1] = e1[..., 2] = mask; e1[..., 3] = 1; e1 = cv2.resize(e1, (TX // 2, TX // 2), interpolation=cv2.INTER_AREA)
m = bpy.data.materials.new('hound'); m.use_nodes = True; nt = m.node_tree; P = nt.nodes['Principled BSDF']
def tex(im, data=False):
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; 
    if data: t.image.colorspace_settings.name = 'Non-Color'
    return t
nt.links.new(tex(image('hound_col', c1)).outputs[0], P.inputs['Base Color']); nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(tex(image('hound_nrm', n1, data=True), True).outputs[0], nm.inputs['Color']); nt.links.new(nm.outputs[0], P.inputs['Normal'])
nt.links.new(tex(image('hound_glow', e1)).outputs[0], P.inputs['Emission Color']); P.inputs['Emission Strength'].default_value = 1; P.inputs['Metallic'].default_value = 0; P.inputs['Roughness'].default_value = .82
me.materials.clear(); me.materials.append(m)
for p in me.polygons: p.material_index = 0; p.use_smooth = True
bpy.ops.object.select_all(action='DESELECT'); H.select_set(True); arm.select_set(True)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_animations=False, export_image_format='JPEG', export_jpeg_quality=84, export_skins=True)
print('WROTE', out, len(me.polygons), 'triangles', len(me.vertices), 'vertices')
cv2.imwrite(out + '.mask.png', (mask[::-1] * 255).astype(np.uint8))
