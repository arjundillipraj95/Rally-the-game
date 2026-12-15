# Otho's, the Autootho's and the fabri's export, as hrolf/export_hrolf.py: the team colour is their red (Otho's and the
# fabri's red trim, found by colour; the Autootho's red skirt, marked XCLOAK by build_otho.py, and its red found too).
# Usage: <rig.blend> <out.glb> <kind>
# Exports the rigged Titus for the game: textures to 1024 (colour only: the game's lighting is flat and cheap),
# the blue cloth (cloak, crest) as its own material over a grey copy of the texture so the game tints it to the
# team, skeleton and skin, no clips (he plays the captain's). Usage: <titus_rig.blend> <out.glb> <full.glb>
import bpy, sys, numpy as np
blend, out, KIND = sys.argv[-3], sys.argv[-2], sys.argv[-1]
bpy.ops.wm.open_mainfile(filepath=blend)
T = bpy.data.objects['titus']; arm = bpy.data.objects['Armature']
src = None
for m in T.data.materials:
    for n in (m.node_tree.nodes if m and m.use_nodes else []):
        if n.type == 'TEX_IMAGE' and 'normal' not in n.image.name and 'metal' not in n.image.name: src = n.image
src.scale(1024, 1024)
px = np.empty(1024 * 1024 * 4, np.float32); src.pixels.foreach_get(px); px = px.reshape(-1, 4)
col = bpy.data.images.new(KIND + '_col', 1024, 1024); col.pixels.foreach_set(px.ravel()); col.file_format = 'JPEG'
lum = (px[:, :3] @ np.array([.299, .587, .114], np.float32))
r, g, b = px[:, 0], px[:, 1], px[:, 2]; isblue = (r > .3) & (r > g * 2.6) & (r > b * 2.4)   # (here: their red)
k = .85 / max(1e-3, float(np.median(lum[isblue]))) if isblue.any() else 1.0   # (the cloth's middle tone reads as the team's own colour)
gry = np.repeat(np.clip(lum * k, 0, 1)[:, None], 3, 1); gry = np.concatenate([gry, np.ones((len(gry), 1), np.float32)], 1)
team = bpy.data.images.new(KIND + '_team', 1024, 1024); team.pixels.foreach_set(gry.ravel()); team.file_format = 'JPEG'

def material(name, image):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; bsdf = nt.nodes['Principled BSDF']
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = image; nt.links.new(t.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Metallic'].default_value = 0; bsdf.inputs['Roughness'].default_value = .8
    return m
body, cloth = material(KIND + '_body', col), material(KIND + '_team_cloth', team)
XI = T.vertex_groups['XCLOAK'].index
# (OTHO9, Arjun 11 Dec) the slimming joined a few faces from his hands to his hips (they hung side by side in the
# A-pose): once the arms come up they stretch into long sticks. Faces with a corner on an arm (forearm or hand
# >50%) and a corner on the body (arm, shoulder and all <20%) go.
if KIND == 'otho':
    import bmesh
    ARMG = {T.vertex_groups[s_ + b_].index for s_ in ('Left', 'Right') for b_ in ('ForeArm', 'Hand')}
    ALLG = ARMG | {T.vertex_groups[s_ + b_].index for s_ in ('Left', 'Right') for b_ in ('Arm', 'Shoulder')}
    armW = [sum(g.weight for g in v.groups if g.group in ARMG) for v in T.data.vertices]
    anyW = [sum(g.weight for g in v.groups if g.group in ALLG) for v in T.data.vertices]
    bm = bmesh.new(); bm.from_mesh(T.data)
    cut = [f for f in bm.faces if max(armW[v.index] for v in f.verts) > .5 and min(anyW[v.index] for v in f.verts) < .2]
    bmesh.ops.delete(bm, geom=cut, context='FACES_ONLY'); bm.to_mesh(T.data); bm.free(); T.data.update()
    print('arm-to-body faces cut', len(cut))
uv = T.data.uv_layers.active.data
T.data.materials.clear(); T.data.materials.append(body); T.data.materials.append(cloth)
# (Arjun 10 Dec) Otho's cloak keeps its cream; only a border along its hem (the lowest ~.06 of it at each place across)
# takes the faction colour
HEM = {}
if KIND == 'otho':
    for v in T.data.vertices:
        if XI in [g.group for g in v.groups]: b = round(v.co.x / .05); HEM[b] = min(HEM.get(b, 9), v.co.z)
def hem(p):
    vs = [T.data.vertices[i] for i in p.vertices]
    if not all(XI in [g.group for g in v.groups] for v in vs): return False
    b = round(sum(v.co.x for v in vs) / len(vs) / .05); h = min(HEM.get(k, 9) for k in (b - 1, b, b + 1))
    if max((vs[i].co - vs[i - 1].co).length for i in range(len(vs))) > .07: return False   # (no long slivers: they showed as flaps)
    return max(v.co.z for v in vs) < h + .1   # (Arjun 15 Dec: a clean band, whole faces inside it, no long spikes)
n = 0
for p in T.data.polygons:
    u = sum(uv[i].uv.x for i in p.loop_indices) / p.loop_total; v = sum(uv[i].uv.y for i in p.loop_indices) / p.loop_total
    x = min(1023, max(0, int(u % 1 * 1024))); y = min(1023, max(0, int(v % 1 * 1024))); q = px[y * 1024 + x]
    red = q[0] > .3 and q[0] > q[1] * 2.6 and q[0] > q[2] * 2.4
    low = all(XI in [g.group for g in T.data.vertices[vi].groups] for vi in p.vertices)
    p.material_index = 1 if red or (low and KIND == 'auto') or (KIND == 'otho' and hem(p)) else 0; n += p.material_index   # (the Autootho's whole skirt)
print('team cloth faces', n, 'of', len(T.data.polygons))
T.vertex_groups.remove(T.vertex_groups['XCLOAK'])
for o in list(bpy.data.objects):
    if o not in (T, arm): bpy.data.objects.remove(o)
if arm.animation_data: arm.animation_data.action = None
for pb in arm.pose.bones: pb.matrix_basis.identity()
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animations=False, export_image_format='JPEG', export_jpeg_quality=85,
                          export_skins=True, export_morph=False, export_yup=True)
print('WROTE', out)
