// C4i: a champion's own hand pieces, horse and clip names, from his page's look (champions/<id>.js):
// Devi's bow in her left fist and an arrow in her right (the sword hidden); in a duel the bow goes on her
// back and she holds an arrow in each hand like daggers (C4g). Her clips are the captain's file's, renamed
// per champion (look.clips for walking, look.swings for her shots, look.duel for the dagger blows).
import * as THREE from 'three';
import { HORN_HOLD } from '../../config/poses.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const GEAR = {}; // name -> loaded scene (bows, arrows)
const HORSES = {}; // name -> { tpl, seat }
let started = null;
// load every champion's own pieces once the captain models are in (horses through warHorse, at the war horse's scale)
export function loadChampGear(champs, warHorse, scale) {
  if (started) return started;
  const L = new GLTFLoader(), all = [];
  for (const c of Object.values(champs)) {
    const k = c.look || {};
    for (const n of [k.bow, k.arrow, k.horn, 'bow_devi', ...(k.duelGear || [])]) if (n && !(n in GEAR)) { GEAR[n] = null; all.push(L.loadAsync(`models/${n}.glb`).then(g => { GEAR[n] = g.scene; }).catch(() => {})); }
    for (const hn of [k.cavHorse, c.recruits && c.recruits.includes('cav') ? 'horse_fjord' : null]) if (hn && !(hn in HORSES)) { HORSES[hn] = null; all.push(L.loadAsync(`models/${hn}.glb`).then(g => { HORSES[hn] = warHorse(g.scene, scale); }).catch(() => {})); } // (C2b: a champion's cavalry horse)
    if (k.horse && !(k.horse in HORSES)) { HORSES[k.horse] = null; all.push(L.loadAsync(`models/${k.horse}.glb`).then(g => { HORSES[k.horse] = warHorse(g.scene, scale); }).catch(() => {})); }
  }
  return (started = Promise.all(all)); // (the figures wait for these: a bow is in the hand from the first one made)
}
// his own horse, if it has loaded (else the war horse)
export const champHorse = cl => (cl && cl.horse && HORSES[cl.horse]) || null;
export const horseNamed = n => HORSES[n] || null; // (C2b)

// ARCH2: the grips, measured at full draw in the bow clips (store/_probe.mjs): the bow upright with its belly toward the
// mark, its grip in the left fist; the arrow from the right fingers toward the bow. The same for her archers (one rig).
const BOW_Q = new THREE.Quaternion(.4338, -.4689, -.3885, .6641), ARROW_Q = new THREE.Quaternion(.4702, -.5393, -.3777, .5878);
const HORN = { scale: 3.2, at: [0, .06, .02], rot: [Math.PI / 2, 0, 0] }; // (POSE1: the horn's size in his fist, where it sits, its turn)
const FLIP = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI); // (POSE1, Arjun 3 Dec: the bow was held back to front: its limbs' tips now sweep back toward her, the tiger to the mark)
function holdBow(hand, o) { o.quaternion.copy(BOW_Q).multiply(FLIP); o.position.set(0, .075, .02); hand.add(o); }
function holdArrow(hand, o) { o.quaternion.copy(ARROW_Q); o.position.set(0, .07, 0); hand.add(o); }
// a clip-rig archer (any army's): her bow in the left fist, the code's bow (made for the code poses) hidden, the bow clips
// (FIX11, Arjun 19 Nov: the bow run hunched them double, the bow flat behind) running: the captain's upright run, the bow
// down by the side in the left fist
export const BOW_CLIPS = { idle: 'bowIdle', walk: 'bowWalkF', walkBack: 'bowWalkB', strafeL: 'bowWalkL', strafeR: 'bowWalkR', run: 'run', runBack: 'bowWalkB', strafeRunL: 'bowWalkL', strafeRunR: 'bowWalkR' };
export function archerBow(R, cl) {
  if (!R.clip) return false;
  const hr = R.bones.hand_R; for (const c of hr.children) if (!c.isBone) c.visible = false;
  const own = cl && cl.archer === 'fabri' && cl.bow, b = piece(own || 'bow_devi'); if (!b) return false; holdBow(R.bones.hand_L, b); // (OTHO6: Otho's fabri carry his hand ballista)
  if (own && cl.bowTurn) { b.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...cl.bowTurn))); b.scale.setScalar(cl.bowScale || 1); } R.cmap = Object.assign({}, BOW_CLIPS); return true;
}
const piece = n => { const s = GEAR[n]; if (!s) return null; const o = s.clone(true); o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; } }); return o; };
// (SIG1, Arjun 22 Dec) his horn on his belt whenever it isn't in his fist (posefx.js prop: one or the other shows): hung on his
// hips, placed once in his own frame as the body stands at first (x his left, y up, z ahead), the size it has in his hand
function beltHorn(R, h) {
  const hips = R.mx && R.mx.Hips; if (!h || !hips) return; R.root.updateMatrixWorld(true);
  const B = HORN_HOLD.belt, V = () => new THREE.Vector3(), rq = R.root.getWorldQuaternion(new THREE.Quaternion()), k = R.root.getWorldScale(V()).x;
  h.name = 'hornBelt'; h.userData.noFold = true; h.scale.setScalar(HORN.scale * HORN_HOLD.scale * R.bones.hand_R.getWorldScale(V()).x / hips.getWorldScale(V()).x);
  h.position.copy(hips.worldToLocal(hips.getWorldPosition(V()).add(V().set(...B.at).multiplyScalar(k).applyQuaternion(rq))));
  h.quaternion.copy(hips.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(rq).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...B.rot, 'YXZ'))));
  hips.add(h); R.hornBelt = h;
}
// her bow and arrows on the clip rig's sockets (the hands' +z along the fingers, as the sword is held)
export function champGear(R, cl) {
  if (!cl || !R.clip) return null;
  if (cl.clips) R.cmap = Object.assign({}, cl.clips);
  if (cl.horn) { const h = piece(cl.horn); if (h) { h.scale.setScalar(HORN.scale); h.position.set(...HORN.at); h.rotation.set(...HORN.rot); h.visible = false; h.name = 'hornProp'; for (const c of R.bones.hand_R.children) if (!c.isBone) c.userData.noFold = true; R.bones.hand_R.add(h); R.horn = h; beltHorn(R, piece(cl.horn)); } } // (POSE1: Hrolf's drinking horn, in his fist for the chug and the toast)
  if (!cl.bow) return null;
  const hr = R.bones.hand_R, hl = R.bones.hand_L, chest = R.bones.chest;
  for (const c of hr.children) if (!c.isBone) c.visible = false; // (the sword: hidden; she draws arrows)
  const g = { bow: piece(cl.bow), back: piece(cl.bow), arrow: piece(cl.arrow), arrow2: piece(cl.arrow), duel: null, cmap: R.cmap };
  if (g.bow && cl.crossbow) { g.bow.quaternion.setFromEuler(new THREE.Euler(...(cl.xbowRot || [0, 0, 0]))); g.bow.position.set(...(cl.xbowAt || [0, .03, .05])); g.bow.scale.setScalar(cl.bowScale || 1); for (const hd of [hr, hl]) for (const c of hd.children) if (!c.isBone) c.visible = false; hr.add(g.bow); R.xbow = g.bow; g.bow.userData.noFold = true; } // (Arjun 10 Dec: Otho's held like a crossbow, in his right fist, the stock along his fingers)
  else if (g.bow) { holdBow(hl, g.bow); if (cl.bowTurn) { g.bow.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...cl.bowTurn))); g.bow.scale.setScalar(cl.bowScale || 1); } } // (OTHO6: his hand ballista: the stock to the mark, the arms level)
  if (cl.duelGear) { g.tools = cl.duelGear.map((n, i) => { const p = piece(n); if (!p) return null; p.quaternion.set(0, 0, 0, 1); p.rotation.x = -Math.PI / 2; p.position.set(0, .06, 0); p.visible = false; (i ? hl : hr).add(p); return p; }).filter(Boolean); } // (OTHO6: Focused mode: hammer right, pry-bar left)
  if (g.arrow) holdArrow(hr, g.arrow);
  if (g.back) { g.back.rotation.set(0, 0, Math.PI * .72); g.back.position.set(.05, .05, -.22); g.back.visible = false; chest.add(g.back); } // (across her back, by the quiver)
  if (g.arrow2) { g.arrow2.rotation.x = Math.PI / 2; g.arrow2.position.set(.05, 0, -.1); g.arrow2.visible = false; hl.add(g.arrow2); }
  return g;
}
// in a duel: the bow on her back, an arrow in each fist, the dagger clips; out of it, back to the bow
export function duelLook(R, g, cl, on) {
  if (!g || g.duel === on) return; g.duel = on;
  if (g.bow) g.bow.visible = !on; if (g.back) g.back.visible = on; if (g.arrow2) g.arrow2.visible = on && !g.tools; if (g.tools) { for (const t of g.tools) t.visible = on; if (g.arrow) g.arrow.visible = !on; }
  R.cmap = on ? {} : g.cmap; // (in a duel she moves as the captain does, no bow held)
  for (const L of [R.lo, R.up]) if (L) L.key = null; // (DUEL4: the clip playing now is picked again from the new names, standing still too)
}
// the clip a blow plays: her own for this kind (a dagger one in a duel), else the rig's
export function champSwing(cl, kind, inDuel, fallback) {
  const m = cl && (inDuel ? cl.duel : cl.swings);
  return m && m[kind] ? m[kind] : fallback;
}
