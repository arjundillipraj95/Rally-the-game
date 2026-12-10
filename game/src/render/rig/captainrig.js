// The generated captain, rigged in code: a skeleton placed from his proportions (measured off the
// model: 1.96 tall, facing +z, T-pose, arms at shoulder height y≈0, head from y≈0.3 up, skirt to
// y≈-0.6, short legs and sandals below), skin weights worked out by region and then smoothed across
// the surface so joints bend instead of creasing. His right hand (the sword) is on -x.
import * as THREE from 'three';
import { makeWeapon } from './weapons.js';

// joint positions (model space, after centring x on the torso), and the heights and reaches the skin
// weights split at, per body: the captain, and the soldier (shorter arms, a bigger helmeted head, the
// arms straightened out level at his shoulders before rigging: see STRAIGHTEN)
const PROFILES = {
  captain: {
    J: {
      hips: [0, -.38, 0], spine: [0, -.2, 0], chest: [0, 0, 0], neck: [0, .24, 0], head: [0, .32, 0],
      upperArm_R: [-.24, 0, 0], foreArm_R: [-.45, 0, 0], hand_R: [-.63, 0, 0],
      upperArm_L: [.24, 0, 0], foreArm_L: [.45, 0, 0], hand_L: [.63, 0, 0],
      thigh_R: [-.14, -.42, 0], shin_R: [-.17, -.66, 0], foot_R: [-.19, -.9, .02],
      thigh_L: [.14, -.42, 0], shin_L: [.17, -.66, 0], foot_L: [.19, -.9, .02],
    },
    W: { armX: .25, armY0: -.17, armY1: .2, arm: [.22, .33, .40, .50, .58, .66], neckY: .18, neck: [.16, .26, .26, .34], torsoY: -.3, torso: [-.25, 0], pad: [.17, -.05], skirtY: -.62, skirt: [-.33, -.62], knee: [-.62, -.72], ankle: [-.8, -.9] },
  },
  soldier: {
    J: {
      hips: [0, -.32, 0], spine: [0, -.12, 0], chest: [0, .08, 0], neck: [0, .27, 0], head: [0, .34, 0],
      upperArm_R: [-.27, .1, 0], foreArm_R: [-.46, .1, 0], hand_R: [-.62, .1, .02],
      upperArm_L: [.27, .1, 0], foreArm_L: [.46, .1, 0], hand_L: [.62, .1, .02],
      thigh_R: [-.13, -.38, 0], shin_R: [-.16, -.67, 0], foot_R: [-.18, -.88, .03],
      thigh_L: [.13, -.38, 0], shin_L: [.16, -.67, 0], foot_L: [.18, -.88, .03],
    },
    W: { armX: .27, armY0: -.08, armY1: .28, arm: [.25, .35, .41, .51, .56, .63], neckY: .22, neck: [.2, .28, .28, .35], torsoY: -.28, torso: [-.22, .05], pad: [.2, 0], skirtY: -.57, skirt: [-.3, -.57], knee: [-.6, -.72], ankle: [-.8, -.88] },
    // his arms hang ~52° below level in the model; they're turned up to level about the shoulder first,
    // so the same poses fit both bodies
    straighten: { pivot: [.27, .1], angle: .9, dir: [.616, -.788] },
  },
};
let J = PROFILES.captain.J;
const PARENT = {
  spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck',
  upperArm_R: 'chest', foreArm_R: 'upperArm_R', hand_R: 'foreArm_R',
  upperArm_L: 'chest', foreArm_L: 'upperArm_L', hand_L: 'foreArm_L',
  thigh_R: 'hips', shin_R: 'thigh_R', foot_R: 'shin_R',
  thigh_L: 'hips', shin_L: 'thigh_L', foot_L: 'shin_L',
};
export const NAMES = Object.keys(PROFILES.captain.J);
export const jointsOf = body => PROFILES[body].J;
const sm = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

// the raw weights for one vertex, by region: {bone: weight}
const rawWeightsFor = W => function rawWeights(x, y) {
  const ax = Math.abs(x), S = x < 0 ? '_R' : '_L', w = {}, A = W.arm;
  const add = (b, v) => { if (v > 0) w[b] = (w[b] || 0) + v; };
  if (ax > W.armX && y > W.armY0 && y < W.armY1) { // the arm, out along x
    const t = ax;
    if (t < A[1]) { const s = sm((t - A[0]) / (A[1] - A[0])); add('chest', 1 - s); add('upperArm' + S, s); }
    else if (t < A[2]) add('upperArm' + S, 1);
    else if (t < A[3]) { const s = sm((t - A[2]) / (A[3] - A[2])); add('upperArm' + S, 1 - s); add('foreArm' + S, s); }
    else if (t < A[4]) add('foreArm' + S, 1);
    else if (t < A[5]) { const s = sm((t - A[4]) / (A[5] - A[4])); add('foreArm' + S, 1 - s); add('hand' + S, s); }
    else add('hand' + S, 1);
  } else if (y > W.neckY) { // neck and head
    const N = W.neck;
    if (y < N[1] + .01) { const s = sm((y - N[0]) / (N[1] - N[0])); add('chest', 1 - s); add('neck', s); }
    else { const s = sm((y - N[2]) / (N[3] - N[2])); add('neck', 1 - s); add('head', s); }
  } else if (y > W.torsoY) { // the torso; the shoulder pads lean toward the arm
    const s = sm((y - W.torso[0]) / (W.torso[1] - W.torso[0])); add('spine', 1 - s); add('chest', s);
    if (ax > W.pad[0] && y > W.pad[1]) { const k = sm((ax - W.pad[0]) / .1) * .45; for (const b in w) w[b] *= 1 - k; add('upperArm' + S, k); }
  } else if (y > W.skirtY) { // hips and skirt: lower down, the skirt follows the legs more
    const lw = sm((W.skirt[0] - y) / (W.skirt[0] - W.skirt[1])) * .6, c = sm(ax / .06);
    add('hips', 1 - lw);
    if (c > .99) add('thigh' + S, lw); else { add('thigh' + S, lw * (.5 + .5 * c)); add('thigh' + (S === '_R' ? '_L' : '_R'), lw * (.5 - .5 * c)); }
  } else { // the legs
    if (y > W.knee[1] - .02) { const s = sm((W.knee[0] - y) / (W.knee[0] - W.knee[1])); add('thigh' + S, 1 - s); add('shin' + S, s); }
    else { const s = sm((W.ankle[0] - y) / (W.ankle[0] - W.ankle[1])); add('shin' + S, 1 - s); add('foot' + S, s); }
  }
  return w;
};

// turn the arms of a body modelled with them hanging up to level, about the shoulder (positions and
// normals; the bend eases in from the armpit so the shoulder stays round)
function straightenArms(geo, { pivot: [px, py], angle, dir: [dx, dy] }) {
  const pos = geo.attributes.position, nor = geo.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), ax = Math.abs(x), sg = x < 0 ? -1 : 1;
    if (ax < px - .06) continue;
    const s = (ax - px) * dx + (y - py) * dy, p = Math.abs((ax - px) * -dy + (y - py) * dx);
    const t = sm((s + .02) / .1) * sm((.17 - p) / .04);
    if (t <= 0) continue;
    const a = angle * t * sg, c = Math.cos(a), sn = Math.sin(a), rx = x - sg * px, ry = y - py;
    pos.setXY(i, sg * px + rx * c - ry * sn, py + rx * sn + ry * c);
    if (nor) { const nx = nor.getX(i), ny = nor.getY(i); nor.setXY(i, nx * c - ny * sn, nx * sn + ny * c); }
  }
  pos.needsUpdate = true; if (nor) nor.needsUpdate = true;
}

// skin weights per vertex from a region function, smoothed over the surface
export function skinWeights(geo, weightFn) {
  const pos = geo.attributes.position, nV = pos.count;
  // weights per vertex, as dense rows, then smoothed over the mesh's neighbours
  // (texture seams split vertices; weights are worked out per welded point so both sides of a seam bend alike)
  const key = i => `${Math.round(pos.getX(i) * 1e4)},${Math.round(pos.getY(i) * 1e4)},${Math.round(pos.getZ(i) * 1e4)}`;
  const weld = new Int32Array(nV), first = new Map(); let nP = 0; const pIdx = [];
  for (let i = 0; i < nV; i++) { const k = key(i); if (!first.has(k)) { first.set(k, nP++); pIdx.push(i); } weld[i] = first.get(k); }
  const B = NAMES.length, Wt = new Float32Array(nP * B);
  for (let p = 0; p < nP; p++) { const i = pIdx[p], w = weightFn(pos.getX(i), pos.getY(i), pos.getZ(i)); for (const b in w) Wt[p * B + NAMES.indexOf(b)] = w[b]; }
  const idx = geo.index.array, nb = Array.from({ length: nP }, () => new Set());
  for (let f = 0; f < idx.length; f += 3) { const a = weld[idx[f]], b = weld[idx[f + 1]], c = weld[idx[f + 2]]; nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); }
  const tmp = new Float32Array(nP * B);
  for (let it = 0; it < 4; it++) {
    for (let i = 0; i < nP; i++) { const N = nb[i]; for (let k = 0; k < B; k++) { let s = 0; for (const j of N) s += Wt[j * B + k]; tmp[i * B + k] = .5 * Wt[i * B + k] + .5 * (N.size ? s / N.size : Wt[i * B + k]); } }
    Wt.set(tmp);
  }
  const sIdx = new Uint16Array(nV * 4), sW = new Float32Array(nV * 4);
  for (let i = 0; i < nV; i++) {
    const p = weld[i], row = []; for (let k = 0; k < B; k++) if (Wt[p * B + k] > .001) row.push([k, Wt[p * B + k]]);
    row.sort((a, b) => b[1] - a[1]); const top = row.slice(0, 4), tot = top.reduce((s, r) => s + r[1], 0) || 1;
    top.forEach(([k, v], j) => { sIdx[i * 4 + j] = k; sW[i * 4 + j] = v / tot; });
  }
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(sIdx, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sW, 4));
}

export function rigCaptain(srcGeo, { gear = true, show = false, body = 'captain', weapon = 'sword', team = null, pack = null } = {}) {
  const PR = PROFILES[body]; J = PR.J;
  const geo = srcGeo.clone(); geo.computeBoundingBox();
  // centre x on the torso (measured at the waist), keep y and z
  const pos = geo.attributes.position, nV = pos.count;
  let xmin = 1e9, xmax = -1e9; for (let i = 0; i < nV; i++) { const y = pos.getY(i); if (y > -.2 && y < -.15) { const x = pos.getX(i); xmin = Math.min(xmin, x); xmax = Math.max(xmax, x); } }
  const x0 = (xmin + xmax) / 2; geo.translate(-x0, 0, 0); if (!geo.attributes.normal) geo.computeVertexNormals();
  if (PR.straighten) straightenArms(geo, PR.straighten);
  skinWeights(geo, rawWeightsFor(PR.W));
  // the skeleton
  const bones = {}; for (const n of NAMES) { bones[n] = new THREE.Bone(); bones[n].name = n; }
  for (const n of NAMES) {
    const p = J[n], par = PARENT[n];
    if (par) { const q = J[par]; bones[n].position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); bones[par].add(bones[n]); }
    else bones[n].position.set(...p);
  }
  const mat = geo.attributes.color ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75 }) : new THREE.MeshStandardMaterial({ color: 0xe8e2d8, roughness: .7 });
  const base = srcGeo.userData.material || mat, mesh = new THREE.SkinnedMesh(geo, team != null && base.map ? teamMaterial(base, team, body === 'soldier' ? .26 : .23) : base);
  mesh.add(bones.hips); mesh.bind(new THREE.Skeleton(NAMES.map(n => bones[n])));
  const root = new THREE.Group(); root.add(mesh);
  if (show) root.add(new THREE.SkeletonHelper(mesh));
  const cape = gear ? addGear(bones, { body, weapon, team, pack }).cape : null;
  return { root, mesh, bones, x0, weapon, cape };
}
// the gear, hung on the hand and head bones (any skeleton's: the bones only need to sit and point as this rig's do)
export function addGear(bones, { body = 'captain', weapon = 'sword', team = null, pack = null } = {}) {
  const teamCol = team != null ? team : 0x2f62c8; let shieldAt = null;
  let cape = null;
  if (pack && pack.cape && bones.chest) { // (C4) hangs from the shoulders down his back; heroes.js lifts it with his speed
    const [w, len] = pack.cape === 2 ? [.5, .55] : [.52, 1.05], g = new THREE.PlaneGeometry(w, len, 1, 6); g.translate(0, -len / 2, 0);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: teamCol, roughness: .9, side: THREE.DoubleSide })); m.castShadow = true;
    cape = new THREE.Group(); cape.position.set(0, .2, -.2); cape.add(m); bones.chest.add(cape); cape.userData.base = .06;
  }
  {
    // a sword in the right fist (blade forward along +z), a shield on the left forearm, a helmet on the head
    const steel = new THREE.MeshStandardMaterial({ color: 0xd8dde2, metalness: .6, roughness: .3 }), gold = new THREE.MeshStandardMaterial({ color: 0xe0b040, metalness: .5, roughness: .4 }), leather = new THREE.MeshStandardMaterial({ color: 0x5a3a20 });
    const sw = pack && pack.swordRaw && weapon === 'sword' ? (o => { o.scale.setScalar(FIT.champSword.s); o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.material = m.material.clone(); m.material.metalness = Math.min(m.material.metalness, .5); } }); if (!pack.swordRoll) return o; const g = new THREE.Group(); g.rotation.z = pack.swordRoll; g.add(o); return g; })(pack.swordRaw.clone(true)) /* (AXE1: an axe turned on its haft, its edge out) */ // (C3: a champion's own sword, in metres, the point along +z)
      : pack && pack.weapon ? packPiece(pack.weapon, FIT.weapon[weapon] || FIT.weapon.sword) : makeWeapon(weapon); sw.position.set(-.08, 0, 0); if (pack && pack.weapon) { sw.rotation.x = Math.PI / 2; sw.position.z = -(FIT.weapon[weapon] || FIT.weapon.sword).grip; }
    else { if (weapon === 'sword') sw.scale.setScalar(1.3); /* (a touch big, so the blade reads at game distance) */ } // (the grip in the fist, the point along the hand's +z)
    bones.hand_R.add(sw);
    // the shield: gripped in the left fist, its face along the hand's +z, its long side along +y.
    // Which way both point is set per pose (see aimGear): the wrist turns to match.
    const sh = new THREE.Group(); sh.position.set(-.1, 0, .12); bones.hand_L.add(sh); shieldAt = sh;
    if (pack && pack.shieldRaw) { const p = pack.shieldRaw.clone(true), F = FIT.champShield; p.rotation.y = Math.PI; p.scale.setScalar(F.s); p.position.z = F.grip; p.traverse(m => { if (m.isMesh) { m.castShadow = true; if (/team/i.test(m.material.name)) { m.material = m.material.clone(); m.material.color.set(teamCol); } } }); sh.add(p); } // (C2b: a painted face in the army's colour) (C3: a champion's own shield, modelled in metres, its face along -z, origin at the grip)
    else if (pack && pack.shield) { const F = pack.small ? FIT.spearShield : FIT.shield, p = packPiece(pack.shield, F, team); p.position.z = F.grip; sh.add(p); } // (C3: the new spearman carries it smaller and closer)
    else if (pack && pack.noShield) { /* (the archer's left hand is empty: it holds the bow) */ }
    else {
    sh.add(new THREE.Mesh(new THREE.BoxGeometry(.5, .7, .06), new THREE.MeshStandardMaterial({ color: teamCol, roughness: .6 })));
    const boss = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 8), gold); boss.position.z = .04; sh.add(boss);
    }
    // the helmet: a cap over the hair, its rim just above the brows (placeholder until the real one)
    if (body === 'captain' && pack && pack.helmet) {
      const p = packPiece(pack.helmet, FIT.helmet, team, pack.helmetMetal); p.position.fromArray(FIT.helmet.at); p.rotation.x += FIT.helmet.tilt; bones.head.add(p);
      // the pack's steel came out chalk-white in daylight: a deeper, polished steel, with a sheen
      p.traverse(m => { if (!m.isMesh || /crest|plume/i.test(m.name)) return; const c = m.material.color, hsl = {}; c.getHSL(hsl); if (hsl.s < .25) { c.multiplyScalar(.62); m.material.metalness = .55; m.material.roughness = .32; } });
    }
    else if (body === 'captain' && !(pack && pack.noHelmet)) { // (C3: a champion's own body wears its own helmet)
    const helm = new THREE.Mesh(new THREE.SphereGeometry(.355, 24, 14, 0, Math.PI * 2, 0, Math.PI * .55), steel); helm.position.set(0, .33, -.03); helm.rotation.x = -.3; helm.scale.set(.97, .96, 1.06); bones.head.add(helm); // (tilted back: the rim rides above the brows and comes down over the nape, like a galea)
    const crest = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: teamCol })); crest.scale.set(.05 / .97, .2 / .96, .28 / 1.06); crest.position.set(0, .34, 0); helm.add(crest); // (rides the helmet's own top, so it follows the tilt)
    }
  }
  return { shield: shieldAt, cape };
}
// this rig's bones with no body on them: poses worked out here are carried onto another skeleton (rig/cliprig.js)
export function bareRig(weapon = 'sword') {
  const bones = {}; for (const n of NAMES) { bones[n] = new THREE.Object3D(); bones[n].name = n; }
  const Jc = PROFILES.captain.J;
  for (const n of NAMES) { const p = Jc[n], par = PARENT[n]; if (par) { const q = Jc[par]; bones[n].position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); bones[par].add(bones[n]); } else bones[n].position.set(...p); }
  const mesh = new THREE.Object3D(), root = new THREE.Group(); mesh.add(bones.hips); root.add(mesh);
  return { root, mesh, bones, weapon };
}

// the equipment pack (separate static models, Z-up with the front toward -Y): each piece turned to
// the rig's frame (Y-up, front +Z), scaled to the captain and placed on its bone. FIT: per piece
// scale, and where it sits (head-bone space for the helmet; the grip's offset for shield and weapons).
export const FIT = {
  helmet: { s: [.68, .8, .74], at: [0, .32, -.03], tilt: -.28 },
  shield: { s: .6, grip: .1 },
  spearShield: { s: .5, grip: .05 },
  champShield: { s: .82, grip: .02 },
  champSword: { s: 1.1 }, // (C3: a champion's own sword in metres, at his scale) // (C3: a champion's own shield in metres: his scale and how far in front of the fist)
  weapon: { sword: { s: .72, grip: .05 }, spear: { s: 1.12, grip: .75 }, jav: { s: .92, grip: .62 } },
};
// a piece from the pack: cloned, turned upright, scaled; its main colour (the one that isn't
// steel, gold, wood or leather) recoloured to the team if one is given
function packPiece(src, fit, team = null, metal = null) {
  const o = src.clone(true), w = new THREE.Group(); o.rotation.x = -Math.PI / 2; w.add(o);
  if (Array.isArray(fit.s)) o.scale.fromArray(fit.s); else w.scale.setScalar(fit.s); // (an array: across, front-to-back, up, in the pack's own frame)
  if (team != null) o.traverse(m => { if (m.isMesh && /crest|plume|scutum|oval|kite|face|field/i.test(m.name) && !/mount|rim|gold|boss/i.test(m.name)) { m.material = m.material.clone(); m.material.vertexColors = false; m.material.color.set(team); m.material.needsUpdate = true; } }); // (vertex colours off: the team colour would multiply with them)
  if (metal != null) o.traverse(m => { if (m.isMesh && /dome|cheek/i.test(m.name)) { m.material = m.material.clone(); m.material.vertexColors = false; m.material.color.set(metal); m.material.needsUpdate = true; } }); // (C1: a helmet's metal takes the armour finish)
  o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.material = m.material.clone(); m.material.metalness = Math.min(m.material.metalness, .3); m.material.roughness = Math.max(m.material.roughness, .45); } }); // (the pack's metals are fully metallic: black without a sky to reflect)
  return w;
}

// team colour: the cream cloth (tunic, sleeves, skirt) in the painted texture is recoloured to the team's
// colour, keeping its folds and shading; skin (much warmer), steel (neutral), leather and gold (darker,
// more saturated) are left alone. Returns a new material; the source one is untouched.
export function teamMaterial(src, hex, neckY = .24) {
  const m = src.clone(), col = new THREE.Color(hex);
  m.onBeforeCompile = sh => {
    sh.uniforms.uTeam = { value: col }; sh.uniforms.uNeck = { value: neckY };
    sh.vertexShader = 'varying float vRestY;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vRestY = position.y;'); // (the body as modelled, before posing: the head is left alone, whatever the pose)
    sh.fragmentShader = 'uniform vec3 uTeam;\nuniform float uNeck;\nvarying float vRestY;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      {
        vec3 c = pow(max(diffuseColor.rgb, vec3(0.)), vec3(1. / 2.2)); // (judged in picture colours)
        float warm = c.r - c.b, lum = dot(c, vec3(.333)), sat = (max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b))) / max(max(c.r, max(c.g, c.b)), .001);
        float k = smoothstep(.08, .14, warm) * (1. - smoothstep(.31, .37, warm)) * smoothstep(.5, .62, lum) * (1. - smoothstep(.33, .4, sat)) * (1. - smoothstep(uNeck - .03, uNeck, vRestY)); // (cloth only below the neck: the pale skin round the eyes stays skin)
        vec3 t = uTeam * (.55 + .55 * smoothstep(.45, .95, lum)); // (the folds stay darker)
        diffuseColor.rgb = mix(diffuseColor.rgb, t, k);
      }`);
  };
  m.customProgramCacheKey = () => 'team';
  return m;
}

// armour regions: the shoulder guards ride the upper arms; the cuirass the chest and spine; the belt
// and the hanging strips the hips, the strips' lower ends partly following the legs (like the skirt)
export function armourWeights(x, y) {
  const ax = Math.abs(x), S = x < 0 ? '_R' : '_L', w = {};
  const add = (b, v) => { if (v > 0) w[b] = (w[b] || 0) + v; };
  const arm = y > -.2 ? sm((ax - .23) / .07) : 0;
  if (y > -.05) { add('chest', 1 - arm); add('upperArm' + S, arm); }
  else if (y > -.27) { const s = sm((y + .27) / .22); add('spine', (1 - s) * (1 - arm)); add('chest', s * (1 - arm)); add('upperArm' + S, arm); }
  else { const lw = sm((-.36 - y) / .2) * .5; add('hips', 1 - lw); add('thigh' + S, lw); }
  return w;
}
// fit a generated armour (its own scale, centred on itself) over the body, and skin it to the same
// skeleton. fit: scale per axis and where its neck rim and belt land. Its shoulder guards were made for
// arms hanging at `armAngle` below level, so that's the pose it's bound in: they follow the arms from there.
const ARMOUR_FIT = { s: [.5, .4375, .48], src: { yNeck: .82, yBelt: -.3, zMid: .03 }, dst: { yNeck: .23, yBelt: -.29, zMid: .018 }, armAngle: .75 };
export function addArmour(R, srcGeo, material, fit = {}) {
  if (!R.bones || !R.bones.upperArm_R) return; /* (OTHO9: a body on the shared clip skeleton has its own armour; never froze the game again) */
  const { armAngle, dst } = { ...ARMOUR_FIT, ...fit }, geo = fitArmour(srcGeo, fit);
  const mesh = new THREE.SkinnedMesh(geo, material); R.root.add(mesh);
  // bind with the arms at the guards' angle, then back to whatever pose they were in
  const keep = Object.fromEntries(Object.entries(R.bones).map(([n, b]) => [n, b.quaternion.clone()]));
  for (const b of Object.values(R.bones)) b.quaternion.identity();
  R.bones.upperArm_R.rotation.set(0, 0, armAngle); R.bones.upperArm_L.rotation.set(0, 0, -armAngle);
  R.root.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(NAMES.map(n => R.bones[n])), mesh.matrixWorld);
  for (const [n, q] of Object.entries(keep)) R.bones[n].quaternion.copy(q);
  R.root.updateMatrixWorld(true);
  tuckBody(R.mesh.geometry, dst);
  R.armour = mesh; return mesh;
}
// the armour's shape, scaled and placed over the body, with which bone moves which part (as this rig names them)
export function fitArmour(srcGeo, fit = {}) {
  const { s, src, dst } = { ...ARMOUR_FIT, ...fit }, geo = srcGeo.clone(), pos = geo.attributes.position;
  const sy = (dst.yNeck - dst.yBelt) / (src.yNeck - src.yBelt);
  let xmin = 1e9, xmax = -1e9; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i); xmin = Math.min(xmin, x); xmax = Math.max(xmax, x); }
  const ax0 = (xmin + xmax) / 2;
  for (let i = 0; i < pos.count; i++) pos.setXYZ(i, (pos.getX(i) - ax0) * s[0], (pos.getY(i) - src.yBelt) * sy + dst.yBelt, (pos.getZ(i) - src.zMid) * s[2] + dst.zMid);
  geo.computeVertexNormals(); geo.computeBoundingSphere();
  skinWeights(geo, armourWeights);
  return geo;
}
export const ARMOUR_ARM = ARMOUR_FIT.armAngle;
// tuck the body in under the armour (unseen there), so the tunic never pokes through the chest plate
// (x0: where the body's middle is, for a body not centred on x = 0)
export function tuckBody(geometry, dst = ARMOUR_FIT.dst, x0 = 0) {
  const bp = geometry.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const x = bp.getX(i) - x0, y = bp.getY(i), z = bp.getZ(i);
    const ax = Math.abs(x);
    if (y < -.32 || y > .22 || ax > .52) continue;
    if (ax <= .3) { // the chest and back: in toward the spine, full under the plate, easing out at the collar
      const k = .8 + .2 * sm((y - .15) / .07);
      bp.setXYZ(i, x * k + x0, y, dst.zMid + (z - dst.zMid) * k);
    } else if (y > -.12) { // the shoulder and upper arm under the guard: in toward the arm's line
      const k = .82 + .18 * sm((ax - .44) / .08);
      bp.setXYZ(i, x + x0, y * k, z * k);
    }
  }
  bp.needsUpdate = true; geometry.computeBoundingSphere();
}

// poses: bone -> [x, y, z] rotation (radians, in the parent's frame); and where the gear points, in
// the character's frame (+z forward, +y up, -x his right): blade (the sword's direction), face (the way
// the shield's front faces) and up (the shield's long side). The wrists turn to match.
export const POSES = {
  tpose: {},
  rest: { pole: [-.08, 1, .2], upperArm_R: [0, 0, 1.25], upperArm_L: [0, 0, -1.25], foreArm_R: [0, .5, 0], foreArm_L: [0, -.5, 0], blade: [-.15, .75, .65], face: [.35, 0, 1], up: [0, 1, 0] },
  windup: { pole: [-.1, .25, 1], chest: [0, .45, 0], spine: [-.05, .15, 0], upperArm_R: [0, -.6, -.35], foreArm_R: [0, 1.7, 0], upperArm_L: [0, -.9, 1.0], foreArm_L: [0, -.6, 0], thigh_R: [.25, 0, 0], thigh_L: [-.35, 0, 0], shin_L: [.4, 0, 0], blade: [-.35, .55, -.75], face: [.2, 0, 1], up: [0, 1, 0] },
  strike: { chest: [0, -.5, 0], spine: [.15, -.2, 0], hips: [0, -.15, 0], upperArm_R: [0, 1.1, .3], foreArm_R: [0, .15, 0], upperArm_L: [0, -.3, -1.1], thigh_R: [-.6, 0, 0], shin_R: [.5, 0, 0], thigh_L: [.35, 0, 0], blade: [.9, .05, .45], face: [.5, 0, .9], up: [0, 1, 0] },
  thrust: { spine: [.2, 0, 0], upperArm_R: [0, 1.45, .1], foreArm_R: [0, 0, 0], upperArm_L: [0, -.8, -.9], foreArm_L: [0, -.6, 0], thigh_R: [-.7, 0, 0], shin_R: [.6, 0, 0], thigh_L: [.4, 0, 0], blade: [0, .03, 1], face: [.3, 0, 1], up: [0, 1, 0] },
  overhead: { pole: [0, -.25, 1], spine: [-.15, 0, 0], upperArm_R: [0, -.3, -1.35], foreArm_R: [0, 1.6, 0], upperArm_L: [0, -.6, .8], foreArm_L: [0, -.5, 0], blade: [0, .45, -.9], face: [.2, 0, 1], up: [0, 1, 0] },
  block: { pole: [-.08, 1, .2], upperArm_L: [0, -1.25, .2], foreArm_L: [0, -.9, 0], upperArm_R: [0, .2, 1.0], foreArm_R: [0, .6, 0], spine: [.1, 0, 0], blade: [-.3, .7, .65], face: [0, 0, 1], up: [0, 1, 0] },
  walk: { pole: [-.08, 1, .2], upperArm_R: [0, 0, 1.2], upperArm_L: [0, 0, -1.2], thigh_R: [-.6, 0, 0], shin_R: [.7, 0, 0], thigh_L: [.45, 0, 0], shin_L: [.3, 0, 0], foot_L: [-.3, 0, 0], blade: [-.15, .75, .65], face: [.35, 0, 1], up: [0, 1, 0] },
};
const _qp = new THREE.Quaternion(), _qm = new THREE.Quaternion(), _qd = new THREE.Quaternion(), _m = new THREE.Matrix4(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3();
// turn a bone so its frame matches a wanted orientation, given in the character's frame
function aimBone(R, bone, qChar) {
  R.mesh.getWorldQuaternion(_qm); _qd.copy(_qm).multiply(qChar);
  bone.parent.getWorldQuaternion(_qp); bone.quaternion.copy(_qp.invert().multiply(_qd)); bone.updateMatrixWorld(true);
}
// the wrists: the sword hand so the blade (its +z) points along `blade`; the shield hand so the shield's
// front (+z) faces `face` with its long side (+y) toward `up`
export function aimGear(R, P) {
  R.root.updateMatrixWorld(true);
  const pole = R.weapon === 'spear' || R.weapon === 'jav', blade = _z.fromArray((pole && P.pole) || P.blade || [-.15, .75, .65]).normalize(); // (spears and javelins point their own way in some poses: upright at rest, the point kept forward)
  aimBone(R, R.bones.hand_R, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), blade));
  _z.fromArray(P.face || [.3, 0, 1]).normalize(); _y.fromArray(P.up || [0, 1, 0]); _y.addScaledVector(_z, -_y.dot(_z)).normalize(); _x.crossVectors(_y, _z);
  aimBone(R, R.bones.hand_L, new THREE.Quaternion().setFromRotationMatrix(_m.makeBasis(_x, _y, _z)));
}
export function applyPose(R, P) {
  for (const n in R.bones) { const r = P[n] || [0, 0, 0]; R.bones[n].rotation.set(r[0], r[1], r[2]); }
  const h = R.bones.hips; if (h.userData.y0 === undefined) h.userData.y0 = h.position.y;
  h.position.y = h.userData.y0 + (P.hipsY || 0); // (the body's bob and crouch)
  aimGear(R, P);
}

// blend two poses: bone rotations and the hip height by k, gear directions turned between the two
export function mixPose(A, B, k) {
  const out = {};
  for (const key of new Set([...Object.keys(A), ...Object.keys(B)])) {
    const a = A[key], b = B[key];
    if (typeof a === 'number' || typeof b === 'number') out[key] = (a || 0) * (1 - k) + (b || 0) * k;
    else { const x = a || (key === 'blade' || key === 'face' || key === 'up' || key === 'pole' ? b : [0, 0, 0]), y = b || (key === 'blade' || key === 'face' || key === 'up' || key === 'pole' ? a : [0, 0, 0]); out[key] = [0, 1, 2].map(i => x[i] * (1 - k) + y[i] * k); }
  }
  return out;
}

// looping moves, as poses worked out from the time t (seconds). Arms swing about x once hanging
// (negative: forward), thighs likewise; a positive shin bends the knee back.
const sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2;
export const CLIPS = {
  // standing: slow breathing, a slight sway of the weight, the weapon held ready
  idle: t => {
    const b = sin(t * TAU / 2.6), w = sin(t * TAU / 5.2);
    return { ...POSES.rest, chest: [.035 * b, .03 * w, 0], spine: [.02, 0, .015 * w], hips: [0, 0, -.015 * w], neck: [-.02 * b, 0, 0], head: [-.015 * b, -.04 * w, 0],
      upperArm_R: [-.04 * b, 0, 1.25 + .04 * b], upperArm_L: [-.03 * b, 0, -1.25 - .04 * b], hipsY: -.006 + .006 * b };
  },
  // running: a forward lean, legs reaching and kicking back, the sword arm pumping, the shield kept up
  // in front, the body bobbing twice a stride and twisting with it
  run: (t, k = 1) => { // k: how hard he's going (a jog at .5, a sprint at 1): stride, lean and bounce grow with it
    const p = t * TAU * 1.5, s = sin(p), c = cos(p), up = Math.abs(cos(p)), A = .55 + .45 * k;
    return { ...POSES.rest,
      spine: [.1 + .14 * k, .1 * s * A, 0], hips: [0, -.14 * s * A, 0], chest: [0, -.06 * s, 0], neck: [-.06 - .08 * k, .04 * s, 0], head: [-.06, 0, 0],
      thigh_R: [(-.9 * s - .12) * A, 0, 0], thigh_L: [(.9 * s - .12) * A, 0, 0],
      // the knee folds as the leg swings through (most as it passes under him), and lands near straight
      shin_R: [.2 + (.95 * Math.max(0, c) + .3 * Math.max(0, s)) * A, 0, 0], shin_L: [.2 + (.95 * Math.max(0, -c) + .3 * Math.max(0, -s)) * A, 0, 0],
      foot_R: [-.25 * s * A, 0, 0], foot_L: [.25 * s * A, 0, 0],
      upperArm_R: [.7 * s * A, 0, 1.15], foreArm_R: [0, .9 + .3 * k, 0],
      upperArm_L: [-.25 * s * A - .3, -.3, -1.05], foreArm_L: [0, -.9, 0],
      blade: [-.25, .85, .45], pole: [-.2, 1, .45], face: [.25, 0, 1], up: [0, 1, 0],
      hipsY: -.02 - .02 * k + .07 * k * up };
  },
};

// one-off moves: key poses at times through the move (0..1 of its length), eased between. The blows
// follow the game's swing timing (.38 s: wound back by .18, the blade through by .34, held, then
// recovering), so the hit lands while the blade is visibly sweeping through.
const R0 = POSES.rest, SH_UP = { upperArm_L: [0, -.9, .85], foreArm_L: [0, -.7, 0], face: [.3, 0, 1], up: [0, 1, 0] }; // (the shield kept up in front through a blow)
const LUNGE_R = { thigh_R: [-.55, 0, 0], shin_R: [.5, 0, 0], thigh_L: [.35, 0, 0], shin_L: [.15, 0, 0] }, BRACE = { thigh_L: [-.35, 0, 0], shin_L: [.4, 0, 0], thigh_R: [.25, 0, 0], shin_R: [.1, 0, 0] };
const blow = (wind, hit, follow) => [[0, R0], [.18, { ...R0, ...SH_UP, ...BRACE, ...wind }], [.27, { ...R0, ...SH_UP, ...LUNGE_R, ...hit }], [.36, { ...R0, ...SH_UP, ...LUNGE_R, ...follow }], [.62, { ...R0, ...SH_UP, ...LUNGE_R, ...follow }], [1, R0]];
export const MOVES = {
  // a forehand: cocked back over the right shoulder, swept flat across to the left
  forehand: { dur: .38, keys: blow(
    { spine: [0, -.25, 0], chest: [0, -.35, 0], upperArm_R: [0, -.5, .25], foreArm_R: [0, 1.0, 0], blade: [-.6, .55, -.55], hipsY: -.04 },
    { spine: [.1, .25, 0], chest: [0, .35, 0], upperArm_R: [0, 1.3, .15], foreArm_R: [0, .2, 0], blade: [.95, .05, .3], hipsY: -.06 },
    { spine: [.1, .35, 0], chest: [0, .5, 0], upperArm_R: [0, 1.65, .35], foreArm_R: [0, .4, 0], blade: [.8, -.15, -.55], hipsY: -.06 }) },
  // a backhand: wound across to the left shoulder, swept out to the right
  backhand: { dur: .38, keys: blow(
    { spine: [0, .25, 0], chest: [0, .4, 0], upperArm_R: [0, 1.75, .3], foreArm_R: [0, 1.4, 0], blade: [.7, .5, -.5], hipsY: -.04 },
    { spine: [.1, -.2, 0], chest: [0, -.3, 0], upperArm_R: [0, .45, .1], foreArm_R: [0, .1, 0], blade: [-.95, .05, .35], hipsY: -.06 },
    { spine: [.1, -.3, 0], chest: [0, -.45, 0], upperArm_R: [0, -.25, .2], foreArm_R: [0, .2, 0], blade: [-.8, -.1, -.6], hipsY: -.06 }) },
  // an overhead chop: the blade raised behind the head, brought straight down in front
  overhead: { dur: .38, keys: blow(
    { spine: [-.22, 0, 0], neck: [-.1, 0, 0], upperArm_R: [0, .1, -1.55], foreArm_R: [0, 1.2, 0], blade: [-.1, .8, -.6], hipsY: -.01 },
    { spine: [.35, 0, 0], upperArm_R: [0, 1.2, -.45], foreArm_R: [0, .2, 0], blade: [0, -.3, 1], hipsY: -.08 },
    { spine: [.45, 0, 0], upperArm_R: [0, 1.3, .4], foreArm_R: [0, .2, 0], blade: [0, -.85, .5], hipsY: -.1 }) },
  // a thrust: drawn back to the hip, then the arm straight out with the body behind it
  thrust: { dur: .38, keys: blow(
    { spine: [-.05, -.2, 0], chest: [0, -.3, 0], upperArm_R: [0, -.35, .95], foreArm_R: [0, 1.8, 0], blade: [0, .1, 1], pole: [0, .1, 1], hipsY: -.03 },
    { spine: [.25, .2, 0], chest: [0, .2, 0], upperArm_R: [0, 1.45, .05], foreArm_R: [0, 0, 0], blade: [0, .02, 1], pole: [0, .02, 1], thigh_R: [-.75, 0, 0], shin_R: [.6, 0, 0], thigh_L: [.45, 0, 0], hipsY: -.09 },
    { spine: [.28, .22, 0], chest: [0, .22, 0], upperArm_R: [0, 1.45, .05], foreArm_R: [0, 0, 0], blade: [0, 0, 1], pole: [0, 0, 1], thigh_R: [-.75, 0, 0], shin_R: [.6, 0, 0], thigh_L: [.45, 0, 0], hipsY: -.09 }) },
  // the heavy blow: a deep crouch with the blade high behind, then a slam down with the whole body
  heavy: { dur: .5, keys: [[0, R0],
    [.4, { ...R0, ...SH_UP, ...BRACE, spine: [-.3, -.3, 0], chest: [0, -.2, 0], upperArm_R: [0, -.4, -1.5], foreArm_R: [0, 1.9, 0], blade: [-.2, .5, -.9], hipsY: -.12 }],
    [.52, { ...R0, ...SH_UP, ...LUNGE_R, spine: [.55, .1, 0], upperArm_R: [0, 1.1, -.25], foreArm_R: [0, .1, 0], blade: [0, -.55, .9], hipsY: -.16 }],
    [.75, { ...R0, ...SH_UP, ...LUNGE_R, spine: [.6, .1, 0], upperArm_R: [0, 1.2, .5], foreArm_R: [0, .1, 0], blade: [0, -.95, .3], hipsY: -.17 }], [1, R0]] },
};
// defence and hit reactions
const GUARD = { spine: [.12, 0, 0], upperArm_L: [0, -1.3, .35], foreArm_L: [0, -1.0, 0], face: [0, 0, 1], up: [0, 1, 0], upperArm_R: [0, .2, 1.0], foreArm_R: [0, .8, 0], blade: [-.3, .7, .55], pole: [-.15, .4, 1], hipsY: -.06, ...BRACE };
POSES.guard = { ...R0, ...GUARD }; // (held while blocking: shield up in front of the chest, crouched behind it)
// a block taking a hit: the shield stays where it is and the whole man gives behind it (rocked back on
// his heels, knees taking it), then sets again. (The arm does not move: it read as pulling the shield in.)
MOVES.block = { dur: .3, keys: [[0, POSES.guard], [.22, { ...POSES.guard, spine: [-.04, 0, 0], chest: [-.06, 0, 0], thigh_L: [-.45, 0, 0], shin_L: [.55, 0, 0], hipsY: -.11 }], [1, POSES.guard]] };
// the spear's overhand stab: raised over the shoulder, point down-forward, driven over the shield's rim
MOVES.thrustHigh = { dur: .38, keys: blow(
  { spine: [-.05, -.15, 0], chest: [0, -.25, 0], upperArm_R: [0, -.2, -1.2], foreArm_R: [0, 1.3, 0], blade: [0, -.15, 1], pole: [0, -.15, 1], hipsY: -.03 },
  { spine: [.3, .15, 0], chest: [0, .2, 0], upperArm_R: [0, 1.25, -.55], foreArm_R: [0, .05, 0], blade: [0, -.25, 1], pole: [0, -.25, 1], hipsY: -.08 },
  { spine: [.32, .18, 0], chest: [0, .22, 0], upperArm_R: [0, 1.3, -.5], foreArm_R: [0, 0, 0], blade: [0, -.28, 1], pole: [0, -.28, 1], hipsY: -.08 }) };
// the spear's skewer (its heavy): a running lunge, the whole body flat behind the point
MOVES.lunge = { dur: .38, keys: blow(
  { spine: [-.1, -.3, 0], chest: [0, -.35, 0], upperArm_R: [0, -.45, .95], foreArm_R: [0, 1.9, 0], blade: [0, .05, 1], pole: [0, .05, 1], hipsY: -.08 },
  { spine: [.5, .25, 0], chest: [0, .25, 0], upperArm_R: [0, 1.5, .1], foreArm_R: [0, 0, 0], blade: [0, -.05, 1], pole: [0, -.05, 1], thigh_R: [-1.05, 0, 0], shin_R: [.85, 0, 0], thigh_L: [.65, 0, 0], shin_L: [.2, 0, 0], hipsY: -.2 },
  { spine: [.52, .25, 0], chest: [0, .25, 0], upperArm_R: [0, 1.5, .1], foreArm_R: [0, 0, 0], blade: [0, -.05, 1], pole: [0, -.05, 1], thigh_R: [-1.05, 0, 0], shin_R: [.85, 0, 0], thigh_L: [.65, 0, 0], shin_L: [.2, 0, 0], hipsY: -.2 }) };
// the javelin's throw: cocked back above the shoulder, the body turned away, then whipped through
const JAV_COCK = { spine: [-.12, -.45, 0], chest: [0, -.4, 0], upperArm_R: [0, -.75, -1.0], foreArm_R: [0, 1.15, 0], blade: [0, .25, 1], pole: [0, .25, 1], upperArm_L: [0, -1.2, .1], foreArm_L: [0, -.3, 0], hipsY: -.04 };
MOVES.throw = { dur: .38, keys: [[0, R0], [.2, { ...R0, ...BRACE, ...JAV_COCK }],
  [.34, { ...R0, ...LUNGE_R, spine: [.3, .35, 0], chest: [0, .4, 0], upperArm_R: [0, 1.35, -.7], foreArm_R: [0, .1, 0], blade: [0, .05, 1], pole: [0, .05, 1], upperArm_L: [0, .2, -1.0], hipsY: -.07 }],
  [.6, { ...R0, ...LUNGE_R, spine: [.35, .4, 0], chest: [0, .45, 0], upperArm_R: [0, 1.4, .2], foreArm_R: [0, .2, 0], blade: [0, -.5, .8], pole: [0, -.5, .8], upperArm_L: [0, .2, -1.1], hipsY: -.07 }], [1, R0]] };
POSES.javDraw = { ...R0, ...BRACE, ...JAV_COCK }; // (a javelin held drawn back, ready to throw)
// the spear planted against a charge: crouched low behind the levelled point, feet wide
POSES.brace = { ...R0, ...SH_UP, spine: [.32, 0, 0], neck: [-.25, 0, 0], thigh_L: [-.75, 0, 0], shin_L: [.95, 0, 0], thigh_R: [.55, 0, 0], shin_R: [.45, 0, 0], upperArm_R: [0, 1.15, .55], foreArm_R: [0, .55, 0], blade: [0, .05, 1], pole: [0, .05, 1], hipsY: -.22 };
// the horn's cheer: weapon and shield thrown up
POSES.cheer = { ...R0, upperArm_R: [0, .2, -1.3], foreArm_R: [0, .3, 0], upperArm_L: [0, -.2, 1.3], foreArm_L: [0, -.3, 0], blade: [0, 1, .15], pole: [0, 1, .15], face: [0, .6, .8], up: [0, 0, -1], neck: [-.2, 0, 0], head: [-.15, 0, 0] };
// the evades: a dive forward (pounce), a crouched hop back behind the shield, and a tucked side roll
// (the roll itself, a full turn about his forward axis, is the root's: see heroes.js)
POSES.evPounce = { ...R0, ...SH_UP, spine: [.55, 0, 0], neck: [-.3, 0, 0], thigh_R: [-1.2, 0, 0], shin_R: [1.0, 0, 0], thigh_L: [.75, 0, 0], shin_L: [.5, 0, 0], upperArm_R: [0, 1.3, .2], foreArm_R: [0, .2, 0], blade: [0, -.1, 1], pole: [0, -.05, 1], hipsY: -.05 };
POSES.evBack = { ...POSES.guard, spine: [.28, 0, 0], neck: [-.2, 0, 0], thigh_L: [-.95, 0, 0], shin_L: [1.25, 0, 0], thigh_R: [-.45, 0, 0], shin_R: [1.1, 0, 0], hipsY: -.16 };
POSES.evRoll = { ...R0, spine: [.75, 0, 0], neck: [.35, 0, 0], thigh_L: [-1.65, 0, 0], shin_L: [2.0, 0, 0], thigh_R: [-1.65, 0, 0], shin_R: [2.0, 0, 0], upperArm_R: [0, .7, .6], foreArm_R: [0, 1.3, 0], upperArm_L: [0, -1.0, .45], foreArm_L: [0, -1.2, 0], blade: [0, .6, .8], pole: [0, .6, .8], face: [0, 0, 1], up: [0, 1, 0] };
// the executions, one per weapon (1.3 s, the blow at .75 s): raised high over the kneeling man, then down
const EX = (raise, strike) => ({ dur: 1.3, keys: [[0, R0], [.42, { ...R0, ...SH_UP, ...BRACE, ...raise }], [.52, { ...R0, ...SH_UP, ...BRACE, ...raise }], [.64, { ...R0, ...SH_UP, ...LUNGE_R, ...strike }], [.88, { ...R0, ...SH_UP, ...LUNGE_R, ...strike }], [1, R0]] });
MOVES.exec_sword = EX( // the coup de grâce: the blade turned point-down above his head, plunged down
  { spine: [-.25, 0, 0], neck: [-.15, 0, 0], upperArm_R: [0, .55, -1.5], foreArm_R: [0, .9, 0], blade: [0, -.55, .85], hipsY: -.02 },
  { spine: [.7, 0, 0], neck: [.2, 0, 0], upperArm_R: [0, 1.25, .35], foreArm_R: [0, .3, 0], blade: [0, -.95, .3], hipsY: -.24 });
MOVES.exec_spear = EX( // run through: drawn far back at the hip, then the whole body behind one thrust, point low
  { spine: [-.1, -.4, 0], chest: [0, -.45, 0], upperArm_R: [0, -.55, .9], foreArm_R: [0, 1.95, 0], blade: [0, -.2, 1], pole: [0, -.2, 1], hipsY: -.06 },
  { spine: [.5, .25, 0], chest: [0, .25, 0], upperArm_R: [0, 1.5, .2], foreArm_R: [0, 0, 0], blade: [0, -.4, 1], pole: [0, -.4, 1], thigh_R: [-1.0, 0, 0], shin_R: [.85, 0, 0], thigh_L: [.6, 0, 0], hipsY: -.2 });
MOVES.exec_jav = EX( // hefted high in both hands, point down, and driven down into him
  { spine: [-.25, 0, 0], neck: [-.15, 0, 0], upperArm_R: [0, .25, -1.55], foreArm_R: [0, 1.0, 0], blade: [0, -.85, .5], pole: [0, -.85, .5], upperArm_L: [0, -.3, 1.3], foreArm_L: [0, -.9, 0], hipsY: -.02 },
  { spine: [.65, 0, 0], neck: [.2, 0, 0], upperArm_R: [0, 1.2, .1], foreArm_R: [0, .2, 0], blade: [0, -.97, .25], pole: [0, -.97, .25], upperArm_L: [0, -1.2, .1], foreArm_L: [0, -.6, 0], hipsY: -.22 });
// the beaten captain, on one knee with his head bowed, weapon and shield hanging
POSES.kneel = { ...R0, spine: [.42, 0, 0], neck: [.25, 0, 0], head: [.2, 0, 0], thigh_L: [-1.45, 0, 0], shin_L: [1.45, 0, 0], foot_L: [.0, 0, 0], thigh_R: [.15, 0, 0], shin_R: [1.75, 0, 0], foot_R: [.6, 0, 0], upperArm_R: [.2, 0, 1.35], upperArm_L: [.2, 0, -1.35], blade: [.1, -.9, .4], pole: [.1, -.9, .4], hipsY: .08 };
// a parry: the blade flicks up and across to turn the blow aside, then out
MOVES.parry = { dur: .32, keys: [[0, R0],
  [.3, { ...R0, ...SH_UP, ...BRACE, chest: [0, .25, 0], upperArm_R: [0, 1.0, -.45], foreArm_R: [0, .9, 0], blade: [.5, .85, .3], hipsY: -.04 }],
  [.55, { ...R0, ...SH_UP, ...BRACE, chest: [0, -.25, 0], upperArm_R: [0, .55, -.2], foreArm_R: [0, .4, 0], blade: [-.7, .55, .45], hipsY: -.04 }], [1, R0]] };
// a shield bash: the shield drawn in, then driven forward with the shoulder and a step
MOVES.bash = { dur: .4, keys: [[0, R0],
  [.25, { ...R0, ...BRACE, chest: [0, .3, 0], spine: [-.05, .1, 0], upperArm_L: [0, -.6, .65], foreArm_L: [0, -1.4, 0], face: [.4, 0, 1], up: [0, 1, 0], hipsY: -.05 }],
  [.45, { ...R0, chest: [0, -.45, 0], spine: [.25, -.2, 0], upperArm_L: [0, -1.5, .05], foreArm_L: [0, -.3, 0], face: [-.1, 0, 1], up: [0, 1, 0], thigh_L: [-.75, 0, 0], shin_L: [.6, 0, 0], thigh_R: [.4, 0, 0], shin_R: [.1, 0, 0], hipsY: -.09 }],
  [.7, { ...R0, chest: [0, -.4, 0], spine: [.22, -.2, 0], upperArm_L: [0, -1.45, .05], foreArm_L: [0, -.35, 0], face: [-.1, 0, 1], up: [0, 1, 0], thigh_L: [-.7, 0, 0], shin_L: [.6, 0, 0], thigh_R: [.4, 0, 0], hipsY: -.09 }], [1, R0]] };
// staggered by a blow: thrown back, arms flung out, a step back, then he finds his feet
MOVES.stagger = { dur: .55, keys: [[0, R0],
  [.18, { ...R0, spine: [-.4, 0, .1], neck: [-.25, 0, 0], head: [-.1, .2, 0], upperArm_R: [-.5, 0, .5], foreArm_R: [0, .3, 0], upperArm_L: [-.5, 0, -.5], foreArm_L: [0, -.3, 0], face: [.6, .3, .7], up: [0, 1, 0], thigh_R: [.4, 0, 0], shin_R: [.35, 0, 0], thigh_L: [-.15, 0, 0], hipsY: -.05 }],
  [.45, { ...R0, spine: [.15, 0, -.05], neck: [.05, 0, 0], upperArm_R: [-.1, 0, 1.0], upperArm_L: [-.1, 0, -1.0], thigh_R: [.25, 0, 0], shin_R: [.3, 0, 0], hipsY: -.06 }], [1, R0]] };
// the sword combo's third blow: a full turn on the spot, blade out at arm's length
MOVES.spin = { dur: .38, at: t => {
  const k = t < .12 ? sm(t / .12) : t < .7 ? 1 : 1 - sm((t - .7) / .3), turn = t < .12 ? 0 : t < .62 ? sm((t - .12) / .5) : 1;
  const out = { ...R0, ...SH_UP, upperArm_R: [0, .25, .15], foreArm_R: [0, .05, 0], blade: [-1, 0, .25], spine: [.1, 0, 0], hipsY: -.06 };
  const P = mixPose(R0, out, k); P.hips = [0, -turn * Math.PI * 2, 0]; return P;
} };
// the pose t (0..1) of the way through a move
export function moveAt(name, t) {
  const M = MOVES[name]; if (M.at) return M.at(t);
  const K = M.keys; let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const [t0, A] = K[i], [t1, B] = K[i + 1], u = Math.min(1, Math.max(0, (t - t0) / (t1 - t0 || 1)));
  return mixPose(A, B, sm(u));
}
