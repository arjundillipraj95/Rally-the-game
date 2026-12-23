// POSE1 (Arjun 3 Dec) a move's body pose, laid over the clips: each pose (config/poses.js) is keyframes of turns per
// bone of the shared skeleton, eased between keys. A turn is [pitch, yaw, roll] (rad) about the CHAMPION's own axes,
// whatever the clip has done to the bone: pitch about his left-right line (+ tips the top of a spine forward, swings a
// hanging arm back), yaw about up (+ to his left), roll about his forward line (+ tips toward his right). Set by the render
// side on every phone: unit.posefx = { name, t: G.T, until? } (until: hold the last key to then). Runs after the clips.
import * as THREE from 'three';
import { POSES, HORN_HOLD } from '../../config/poses.js';
import { setHands, handsNow, gripWorld } from './hands.js';
const _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _r = new THREE.Quaternion(), _a = new THREE.Vector3(), acc = new Map();
const AX = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
const ORDER = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand',
  'RightUpLeg', 'RightLeg', 'RightFoot', 'LeftUpLeg', 'LeftLeg', 'LeftFoot'];
const ease = k => k * k * (3 - 2 * k);
// the turns now: { Bone: [p, y, r] }, or null when the pose is over
export function poseAt(P, T) {
  const D = POSES[P.name]; if (!D) return null;
  let t = T - P.t; const end = D.keys[D.keys.length - 1][0];
  if (t < 0) return null;
  if (t > end) { if (P.until != null && T < P.until) t = end; else return null; }
  let i = 0; while (i < D.keys.length - 2 && t > D.keys[i + 1][0]) i++;
  const [t0, a] = D.keys[i], [t1, b] = D.keys[Math.min(i + 1, D.keys.length - 1)], k = t1 > t0 ? ease(Math.min(1, Math.max(0, (t - t0) / (t1 - t0)))) : 1;
  acc.clear();
  for (const n of ORDER) { const A = a[n], B = b[n]; if (!A && !B) continue; const x = A || [0, 0, 0], y = B || [0, 0, 0]; acc.set(n, [x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k, x[2] + (y[2] - x[2]) * k]); }
  return acc;
}
// a pose's prop ('horn') in his fist instead of his weapon, while the pose lasts
const _m4 = new THREE.Matrix4(); let hornQ = null;
function prop(R, on) {
  if (R.horn) { const h = R.horn, u = h.userData; if (!u.p0) u.p0 = h.position.clone(), u.s0 = h.scale.x; h.position.copy(u.p0); h.scale.setScalar(u.s0 * HORN_HOLD.scale); h.position.add(_v1.set(...HORN_HOLD.shift)); // (SIG1: one size, turn (`basis`: where its x, y, z go in the hand) and place (`shift`, in the socket) of the horn in his fist, in every pose)
    if (!hornQ) hornQ = new THREE.Quaternion().setFromRotationMatrix(_m4.makeBasis(...HORN_HOLD.basis.map(v => new THREE.Vector3(...v)))); h.quaternion.copy(hornQ); }
  if (!R.horn || !!R.propOn === on) return; R.propOn = on; R.horn.visible = on; if (R.hornBelt) R.hornBelt.visible = !on;
  for (const c of R.bones.hand_R.children) if (!c.isBone && c !== R.horn) { if (on) { c.userData.wasVis = c.visible; c.visible = false; } else if (c.userData.wasVis != null) c.visible = c.userData.wasVis; }
}
// (HOME2) a pose with `hide`: both hands empty (sword, shield, bow put away) while it lasts, e.g. arms crossed
function empty(R, on) {
  if (!on && !R.hidOn) return; R.hidOn = on;
  for (const hd of [R.bones.hand_R, R.bones.hand_L, R.bones.foreArm_L]) if (hd) for (const c of hd.children) { if (c.isBone || c === R.horn) continue;
    c.traverse(m => { if (!m.isMesh) return; // (mesh by mesh, every frame: the gear code shows and hides their groups)
      if (on) { if (m.userData.hidVis == null) m.userData.hidVis = m.visible; m.visible = false; }
      else if (m.userData.hidVis != null) { m.visible = m.userData.hidVis; m.userData.hidVis = null; } }); }
}
export function poseFx(R, u, T, top) {
  const P = u.posefx; if (!P || !R.mx) { if (R.propOn) prop(R, false); if (R.hidOn) empty(R, false); if (R.twirlOn) twirl(R, null, 0); if (R.slideOn) slide(R, null); R.xbAim = null; setHands(R, handsNow(R, u, null)); return; } // (HAND2: his battle hands)
  const wt = P.out != null ? Math.max(0, 1 - (T - P.out) / (P.outT || .15)) : 1; R.dropW = 0; // (HIT4: a pose told to let go, eased out)
  const turns = wt > 0 ? poseAt(P, T) : null; if (!turns) { u.posefx = null; prop(R, false); empty(R, false); twirl(R, null, 0); slide(R, null); R.xbAim = null; setHands(R, handsNow(R, u, null)); return; }
  prop(R, POSES[P.name].prop === 'horn' && !(T - P.t > POSES[P.name].propTo)); empty(R, !!POSES[P.name].hide); setHands(R, handsNow(R, u, POSES[P.name].hands)); // (HAND1) (HAND2: over his battle hands)
  const D = POSES[P.name]; R.xbAim = D.xbow || null; // (HOME3: where Otho's crossbow points during this pose)
  if (!turns.size && !D.aim && !D.aimKeys && !D.twirl && !D.shift) return;
  top.updateMatrixWorld(true); top.getWorldQuaternion(_r);
  if (D.square) { square(R, 'Hips', 'LeftUpLeg', 'RightUpLeg', 'Spine'); square(R, 'Spine2', 'LeftArm', 'RightArm', 'Neck'); restLegs(R); } // (HOME3: hips and chest set square, legs as the model stands in its bind pose to him, over the battle idle's twist)
  for (const [n, v] of turns) {
    const bone = R.mx[n]; if (!bone || !bone.parent) continue;
    bone.parent.updateWorldMatrix(true, false); bone.parent.getWorldQuaternion(_p);
    for (let i = 0; i < 3; i++) { if (!v[i]) continue;
      _a.copy(AX[i]).applyQuaternion(_r); // (his axis, in the world)
      _q.setFromAxisAngle(_a, v[i] * wt); // (the turn in the world) -> in the parent's space, on the bone
      bone.quaternion.premultiply(_q.premultiply(_p.clone().invert()).multiply(_p));
    }
    bone.updateMatrixWorld(true);
  }
  const mix = (D.mix && D.aimKeys ? mixAt(D, T - P.t) : 1) * wt, was = mix < 1 ? Object.keys(D.aimKeys[0][1]).map(n => R.mx[n] && [R.mx[n], R.mx[n].quaternion.clone()]).filter(Boolean) : null;
  if (D.aim || D.aimKeys) aimBones(R, D.aimKeys ? aimAt(D.aimKeys, T - P.t, P) : D.aim, top, D.aimYaw || 0);
  twirl(R, D.twirl, T - P.t); slide(R, D.shift); reachFx(R, u, T, 'head');
  if (was) { for (const [b, q] of was) b.quaternion.copy(q.slerp(b.quaternion, mix)); R.mx.Hips.updateMatrixWorld(true); }
  if (D.plant) { R.dropW = mix; R.dropY = lowest(R, top); } // (HIT4)
}
// (HIT4) `plant`: how far his lowest foot or knee is below his root (m): heroes.js stands him on it, so a man on one knee kneels
// on the ground and doesn't hang over it
const LOW = [['LeftFoot', .1], ['RightFoot', .1], ['LeftToeBase', .03], ['RightToeBase', .03], ['LeftLeg', .09], ['RightLeg', .09]], _lw = new THREE.Vector3(), _lr = new THREE.Vector3();
function lowest(R, top) { const y0 = top.getWorldPosition(_lr).y, s = top.getWorldScale(_lw).y; let lo = 1e9; for (const [n, r] of LOW) { const b = R.mx[n]; if (b) lo = Math.min(lo, b.getWorldPosition(_lw).y - r * s); } return y0 - lo; }
// (SIG1) `mix: [s in, s out]`: how much of the aimed bones is the pose's and how much the clip's: a battle pose eases in and out
function mixAt(D, t) { const [a, b] = D.mix, end = D.keys[D.keys.length - 1][0]; return ease(Math.min(1, a ? Math.max(0, t / a) : 1, b ? Math.max(0, (end - t) / b) : 1)); }
// (HOME3) `shift: { R: [x, y, z], L: ... }`: what his hand holds slid in his fist for this pose (in the hand socket's
// space), so a piece held some other way in battle sits in the closed hand; back where it was after
function slide(R, S) {
  if (!S && !R.slideOn) return; R.slideOn = !!S;
  for (const sd of ['R', 'L']) { const so = R.bones && R.bones['hand_' + sd]; if (!so) continue;
    for (const o of so.children) { if (o.isBone || o === R.horn) continue; const u = o.userData; if (!u.sp0) u.sp0 = o.position.clone();
      if (!u.tp0 || !R.twirlOn) o.position.copy(u.sp0); if (S && S[sd]) o.position.add(_v3.set(...S[sd])); } }
}
// (HOME3) `aimKeys`: the aim itself in keys [time s, { Bone: [x, y, z] }], eased between like the turns (a bone in only
// one of the two keys keeps that key's way); held at the last key like the turns
const aimNow = {};
function aimAt(K, t, P) {
  const end = K[K.length - 1][0]; if (t > end) t = end; if (t < 0) t = 0;
  let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const [t0, a] = K[i], [t1, b] = K[Math.min(i + 1, K.length - 1)], k = t1 > t0 ? ease(Math.min(1, Math.max(0, (t - t0) / (t1 - t0)))) : 1;
  for (const n in aimNow) delete aimNow[n];
  for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[n] || b[n], y = b[n] || a[n]; aimNow[n] = x.map((v, j) => v + ((y[j] ?? v) - v) * k); }
  return aimNow;
}
// (HOME3) `twirl: [from s, to s, turns]`: the weapon in his right fist rolls about its handle that many times (eased),
// then sits as it was. Its swoosh marks turn with it.
const _tq = new THREE.Quaternion(), _tz = new THREE.Vector3(0, 0, 1);
function twirl(R, W, t) {
  const hr = R.bones && R.bones.hand_R; if (!hr || (!W && !R.twirlOn)) return; R.twirlOn = !!W; // (only a pose with a twirl touches the pieces)
  const w = R.twirlW || (R.twirlW = hr.children.filter(c => !c.isBone && c !== R.horn && c !== R.xbow && (c.visible || /^blade_/.test(c.name))));
  for (const o of w) { if (!o.userData.tq0) o.userData.tq0 = o.quaternion.clone(), o.userData.tp0 = o.position.clone(); o.quaternion.copy(o.userData.tq0); o.position.copy(o.userData.tp0); }
  if (!W || t <= W[0] || t >= W[1] || !w.length) return;
  const main = w.find(o => !/^blade_/.test(o.name)) || w[0], at = main.userData.tp0, ax = _tz.set(0, 0, 1).applyQuaternion(main.userData.tq0);
  _tq.setFromAxisAngle(ax, ease((t - W[0]) / (W[1] - W[0])) * W[2] * Math.PI * 2);
  for (const o of w) { o.position.sub(at).applyQuaternion(_tq).add(at); o.quaternion.premultiply(_tq); }
}
// (HOME2) a pose's `aim`: some bones pointed straight along a direction in the champion's own frame (x his left, y up,
// z ahead), whatever the clip had: e.g. arms crossed. Parents first (the upper arm, then the forearm).
const _sq = new THREE.Quaternion(), _x = new THREE.Vector3(), _u = new THREE.Vector3(), _yq = new THREE.Quaternion(), _Y = new THREE.Vector3(0, 1, 0), _w = new THREE.Vector3(), _c = new THREE.Vector3(), _t = new THREE.Vector3(), _bw = new THREE.Quaternion(), _aq = new THREE.Quaternion();
const NEXT = { RightUpLeg: 'RightLeg', LeftUpLeg: 'LeftLeg', RightLeg: 'RightFoot', LeftLeg: 'LeftFoot', RightFoot: 'RightToeBase', LeftFoot: 'LeftToeBase',
  RightArm: 'RightForeArm', LeftArm: 'LeftForeArm', RightForeArm: 'RightHand', LeftForeArm: 'LeftHand', RightHand: '', LeftHand: '', RightToeBase: '', LeftToeBase: '' }; // (each bone aims at its next joint; the ends, along their own length)
function aimBones(R, aim, top, yaw) { // yaw: the frame turned with his hips, so the arms stay on his chest
  top.getWorldQuaternion(_r); if (yaw) _r.multiply(_yq.setFromAxisAngle(_Y, yaw));
  for (const n of Object.keys(NEXT)) {
    const d = aim[n], bone = R.mx[n], kid = R.mx[NEXT[n]]; if (!d || !bone || !bone.parent || (NEXT[n] && !kid)) continue;
    bone.updateWorldMatrix(true, true);
    if (kid) { bone.getWorldPosition(_w); kid.getWorldPosition(_c); _c.sub(_w).normalize(); } else bone.getWorldQuaternion(_bw), _c.set(0, 1, 0).applyQuaternion(_bw);
    _t.set(d[0], d[1], d[2]).normalize().applyQuaternion(_r);
    _aq.setFromUnitVectors(_c, _t); bone.getWorldQuaternion(_bw); bone.parent.getWorldQuaternion(_p);
    if (d.length === 12 && hold(R, n, bone, d)) { bone.updateMatrixWorld(true); continue; }
    if (d.length > 3) { // (HOME3: [way, then where his own x should face], e.g. a hand's knuckle line: turned about the way to it)
      _bw.premultiply(_aq); _x.set(1, 0, 0).applyQuaternion(_bw); _u.set(d[3], d[4], d[5]).applyQuaternion(_r);
      _x.addScaledVector(_t, -_x.dot(_t)).normalize(); _u.addScaledVector(_t, -_u.dot(_t)).normalize();
      _aq.setFromAxisAngle(_t, Math.atan2(_w.crossVectors(_x, _u).dot(_t), _x.dot(_u))); bone.quaternion.copy(_p.invert().multiply(_aq.multiply(_bw)));
    } else bone.quaternion.copy(_p.invert().multiply(_aq.multiply(_bw)));
    bone.updateMatrixWorld(true);
  }
}
// (HOME3) a bone set square to his frame: the line from its right mark to its left along his x, the way to its up mark
// along his y
const _sx = new THREE.Vector3(), _sy = new THREE.Vector3();
function square(R, n, l, r, up) {
  const bone = R.mx[n]; if (!bone || !bone.parent) return; bone.updateWorldMatrix(true, true);
  if (!R.mx[l] || !R.mx[r] || !R.mx[up]) return;
  _sx.copy(R.mx[l].getWorldPosition(_v1)).sub(R.mx[r].getWorldPosition(_v2)); _sy.copy(R.mx[up].getWorldPosition(_v1)).sub(bone.getWorldPosition(_v2));
  frame(_m1, _sx, _sy); frame(_m2, new THREE.Vector3(1, 0, 0).applyQuaternion(_r), new THREE.Vector3(0, 1, 0).applyQuaternion(_r));
  _q1.setFromRotationMatrix(_m2.multiply(_m1.transpose())); bone.getWorldQuaternion(_bw); bone.parent.getWorldQuaternion(_p);
  bone.quaternion.copy(_p.invert().multiply(_q1.multiply(_bw))); bone.updateMatrixWorld(true);
}
// (HOME3) his legs as the model was built standing (its bind pose: straight, feet flat), over the battle idle's crouch
const LEGB = ['UpLeg', 'Leg', 'Foot', 'ToeBase'].flatMap(n => ['Left' + n, 'Right' + n]);
function restLegs(R) {
  if (!R.legRest) { R.legRest = {}; let sk = null; R.root.traverse(o => { if (!sk && o.isSkinnedMesh && o.skeleton.bones.includes(R.mx.LeftUpLeg)) sk = o.skeleton; }); if (!sk) return;
    const bind = b => { const i = sk.bones.indexOf(b); return i < 0 ? null : new THREE.Matrix4().copy(sk.boneInverses[i]).invert(); };
    for (const n of LEGB) { const b = R.mx[n], w = b && bind(b), pw = b && bind(b.parent); if (!w || !pw) continue; const q = new THREE.Quaternion(); pw.invert().multiply(w).decompose(_v1, q, _v2); R.legRest[n] = q; } }
  for (const n in R.legRest) R.mx[n].quaternion.copy(R.legRest[n]);
  R.mx.Hips.updateMatrixWorld(true);
}
// (HOME3) a hand turned by what it holds: 12 numbers [a line of the held piece, where it should point, a second line of
// it, where that should face], the lines in the hand socket's space (where the piece hangs), the ways in his frame
const _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _q1 = new THREE.Quaternion(), _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();
function frame(m, a, b) { _v1.copy(a).normalize(); _v3.crossVectors(_v1, b).normalize(); _v2.crossVectors(_v3, _v1); return m.makeBasis(_v1, _v2, _v3); }
function hold(R, n, bone, d) {
  const sock = R.bones && R.bones[n === 'RightHand' ? 'hand_R' : 'hand_L']; if (!sock) return false;
  sock.updateWorldMatrix(true, false); bone.getWorldQuaternion(_bw); const rel = sock.getWorldQuaternion(_sq).premultiply(_bw.clone().invert()); // (the socket in the bone's frame)
  frame(_m1, new THREE.Vector3(d[0], d[1], d[2]), new THREE.Vector3(d[6], d[7], d[8]));
  frame(_m2, new THREE.Vector3(d[3], d[4], d[5]).applyQuaternion(_r), new THREE.Vector3(d[9], d[10], d[11]).applyQuaternion(_r));
  _q1.setFromRotationMatrix(_m2.multiply(_m1.transpose())); // (the socket's way in the world)
  bone.parent.getWorldQuaternion(_p); bone.quaternion.copy(_p.invert().multiply(_q1.multiply(rel.invert())));
  return true;
}
// (HOME3) `reach: { L: { on: 'xbow', at: [x, y, z] } }`: his hand's grip brought onto a point, by turning his upper arm and
// forearm (two-bone reach, the elbow down and out). `on`: 'xbow' (a point of Otho's crossbow, in its own space; run after
// it is placed, heroes.js) or 'head' (a point from his head, in his frame: Hrolf's mouth). `keys: [[time, [x, y, z]], ...]`
// moves the point over the pose instead of `at`. (SIG1) `by: 'rim'`: the horn's rim brought there, not his grip; `face`: the point turns with his head; `w`: how far
// from where the pose has it to the point, [time, 0..1] keys.
const _S = new THREE.Vector3(), _E = new THREE.Vector3(), _W = new THREE.Vector3(), _T = new THREE.Vector3(), _G = new THREE.Vector3(), _ri = new THREE.Quaternion(), aimOne = {};
export function reachFx(R, u, T, on) {
  const P = u.posefx, D = P && POSES[P.name]; if (!D || !D.reach || !R.mx) return;
  for (const sd of ['R', 'L']) { const Q = D.reach[sd]; if (!Q || Q.on !== on || (on === 'xbow' && !(R.xbow && R.xbow.visible))) continue;
    const w = Q.w ? aimAt(Q.w.map(([t, v]) => [t, { p: [v] }]), T - P.t, P).p[0] : 1, at = Q.keys ? aimAt(Q.keys.map(([t, v]) => [t, { p: v }]), T - P.t, P).p.slice() : Q.at, S = sd === 'R' ? 'Right' : 'Left';
    const arm = R.mx[S + 'Arm'], fore = R.mx[S + 'ForeArm'], hand = R.mx[S + 'Hand']; if (!arm || !fore || !hand || w <= 0) continue;
    R.root.updateMatrixWorld(true); R.root.getWorldQuaternion(_ri);
    if (on === 'xbow') { R.xbow.updateWorldMatrix(true, false); R.xbow.localToWorld(_T.set(...at)); }
    else { if (Q.face) R.mx.Head.getWorldQuaternion(_ri); R.mx.Head.getWorldPosition(_T).add(_G.set(...at).applyQuaternion(_ri)); }
    const held = () => Q.by === 'rim' ? R.horn && (R.horn.updateWorldMatrix(true, false), R.horn.localToWorld(new THREE.Vector3(...HORN_HOLD.rim))) : gripWorld(R, sd);
    if (w < 1) { const g = held(); if (!g) continue; _T.lerpVectors(g, _T, w); }
    for (let it = 0; it < 4; it++) { // (a few times: the hand's grip point moves with the solve)
      arm.getWorldPosition(_S); fore.getWorldPosition(_E); hand.getWorldPosition(_W); const gp = held(); if (!gp) break;
      const W = _G.copy(_T).sub(gp.sub(_W)); // (where the wrist must go for the grip point to land on the target)
      const a = _E.distanceTo(_S), b = _W.distanceTo(_E), d = Math.min(a + b - 1e-3, Math.max(1e-3, W.distanceTo(_S)));
      const dir = W.clone().sub(_S).normalize(), x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
      R.root.getWorldQuaternion(_ri); const pole = new THREE.Vector3(sd === 'R' ? -.6 : .6, -1, -.25).applyQuaternion(_ri); pole.addScaledVector(dir, -pole.dot(dir)).normalize();
      const elbow = _S.clone().addScaledVector(dir, x).addScaledVector(pole, h), wr = _S.clone().addScaledVector(dir, d);
      _ri.invert(); for (const k in aimOne) delete aimOne[k];
      aimOne[S + 'Arm'] = elbow.clone().sub(_S).applyQuaternion(_ri).toArray(); aimOne[S + 'ForeArm'] = wr.sub(elbow).applyQuaternion(_ri).toArray();
      const ha = (D.aimKeys ? aimAt(D.aimKeys, T - P.t, P) : D.aim || {})[S + 'Hand']; if (ha) aimOne[S + 'Hand'] = ha;
      aimBones(R, aimOne, R.root, D.aimYaw || 0);
    }
  }
}
export const posing = u => !!(u && u.posefx);
