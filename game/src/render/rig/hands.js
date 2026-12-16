// HAND1: a champion's fingers. Bodies with hand bones (<Side>Fingers1/2, <Side>Thumb1/2, added by
// tools/models/hands.mjs) close or open their hands to a shape from config/hands.js; the clips never move these bones.
// Each bone turns about its own x axis (+ closes). Bodies without the bones are left as they are.
import * as THREE from 'three';
import { HAND_SHAPES, BATTLE_HANDS } from '../../config/hands.js';
import { fitGrip } from './gripfit.js';
const PARTS = ['Fingers1', 'Fingers2', 'Thumb1', 'Thumb2'], X = new THREE.Vector3(1, 0, 0), _q = new THREE.Quaternion();
const SIDES = { R: 'Right', L: 'Left' };

// shapes: { R: name, L: name } (or one name for both); null puts the hands back as the model has them
export function setHands(R, shapes) {
  if (!R.mx || !R.mx.RightFingers1) return;
  if (!shapes && !R.handsOn) return;
  R.handsOn = !!shapes;
  for (const s of ['R', 'L']) {
    const nm = shapes && (typeof shapes === 'string' ? shapes : shapes[s]), want = Array.isArray(nm) ? nm : nm && HAND_SHAPES[nm]; // (HAND2: or the turns themselves, a fitted grip)
    PARTS.forEach((p, i) => {
      const b = R.mx[SIDES[s] + p]; if (!b) return;
      const u = b.userData; if (!u.q0) { u.q0 = b.quaternion.clone(); if (u.curl == null) u.curl = 0; }
      b.quaternion.copy(u.q0); if (want) b.quaternion.multiply(_q.setFromAxisAngle(X, want[i] - u.curl));
    });
  }
}

// HAND2: where a handle lies when this hand closes to `shape`, in the hand bone's space. The fingers are drawn as three
// equal lengths: the palm before the knuckles (flat), past the knuckles bent by the shape's first turn, past the middle
// joints by its second (each a full turn from a flat hand: the model's own bend lies in its skin, not its bones' line);
// the handle lies at the middle of the circle through the palm's end, the middle joints and the fingertips.
const _k1 = new THREE.Vector3(), _d = new THREE.Vector3(), _ax = new THREE.Vector3(), _q1 = new THREE.Quaternion();
export function gripCentre(R, side, shape) {
  const S = SIDES[side], f1 = R.mx[S + 'Fingers1'], f2 = R.mx[S + 'Fingers2'], w = HAND_SHAPES[shape]; if (!f1 || !f2 || !w) return null;
  const q0 = f1.userData.q0 || f1.quaternion, L = f2.position.length(), c = f1.userData.curl || 0;
  _q1.copy(q0); _ax.set(1, 0, 0).applyQuaternion(_q1); _d.set(0, 1, 0).applyQuaternion(_q1).applyAxisAngle(_ax, -c); // (the fingers' line, flat)
  _k1.copy(f1.position);
  const P0 = _k1.clone().addScaledVector(_d, -L), d1 = _d.clone().applyAxisAngle(_ax, w[0]), K2 = _k1.clone().addScaledVector(d1, L), T = K2.clone().addScaledVector(d1.applyAxisAngle(_ax, w[1]), L);
  const a = P0.sub(T), b = K2.sub(T), n = new THREE.Vector3().crossVectors(a, b), nn = n.lengthSq(); if (nn < 1e-12) return null;
  return new THREE.Vector3().crossVectors(n, a).multiplyScalar(b.lengthSq()).add(new THREE.Vector3().crossVectors(b, n).multiplyScalar(a.lengthSq())).multiplyScalar(1 / (2 * nn)).add(T);
}
// HAND2: a piece hung on a hand socket moved so its origin (its grip) sits where the hand closes round it; `with` move along.
// turn = true: a sword, axe or tool, its handle along its socket's z: turned (about its grip) so the handle lies along the
// knuckles' line, the way a fist holds a handle; its blade keeps to the side it pointed. Not slid along the handle either.
const _r = new THREE.Quaternion(), _sq = new THREE.Quaternion(), _sqi = new THREE.Quaternion();
function seat(R, side, sock, piece, shape, withIt = [], turn = false) {
  const C = gripCentre(R, side, shape); if (!C) return;
  sock.updateMatrix(); _sq.copy(sock.quaternion); _sqi.copy(_sq).invert(); const k = 1 / sock.scale.x;
  const Cs = C.clone().sub(sock.position).applyQuaternion(_sqi).multiplyScalar(k); // (where it closes, in the socket's space)
  if (turn) {
    const f1 = R.mx[SIDES[side] + 'Fingers1'], kn = new THREE.Vector3(1, 0, 0).applyQuaternion(f1.userData.q0 || f1.quaternion).applyQuaternion(_sqi), ax = new THREE.Vector3(0, 0, 1).applyQuaternion(piece.quaternion);
    const at = piece.position.clone(); if (kn.dot(ax) < 0) kn.negate();
    _r.setFromUnitVectors(ax.normalize(), kn.normalize()); piece.userData.gripTurn = 2 * Math.acos(Math.min(1, Math.abs(_r.w)));
    for (const o of [piece, ...withIt]) { o.position.sub(at).applyQuaternion(_r).add(at); o.quaternion.premultiply(_r); }
  }
  const d = Cs.sub(piece.position); if (turn) { const ax = new THREE.Vector3(0, 0, 1).applyQuaternion(piece.quaternion); d.addScaledVector(ax, -d.dot(ax)); }
  for (const o of [piece, ...withIt]) o.position.add(d);
  // then fitted to his own skin: the handle through the hole his hand leaves, the hand shut only as far as it is thick
  const memo = FITS.get(R.S) || (FITS.set(R.S, new Map()), FITS.get(R.S)), key = side + (R.held ? R.held.length : 0);
  if (!memo.has(key)) memo.set(key, shape === 'hold' && turn ? fitGrip(R, side, piece, turn ? new THREE.Vector3(0, 0, 1).applyQuaternion(piece.quaternion).applyQuaternion(_sq).normalize() : null, gripCentre(R, side, shape)) : null);
  const F = memo.get(key);
  if (F) { const m = F.move.clone().applyQuaternion(_sqi).multiplyScalar(k); for (const o of [piece, ...withIt]) o.position.add(m); (R.gripShape || (R.gripShape = {}))[side] = F.shape; }
  (R.held || (R.held = [])).push({ side, piece, shape, turn, fit: F }); // (what sits where, for the checks)
}
const FITS = new WeakMap(); // (per body, hand and piece: worked out once)
// HAND2: a champion's battle hands (config BATTLE_HANDS), and what he holds seated in them: his sword or axe (and the marks
// its swoosh follows), her bow, Otho's duel tools, Hrolf's horn. Otho's crossbow is placed by its own aim (heroes.js).
export function gripHands(R, cl, cg) {
  const B = cl && BATTLE_HANDS[cl.model]; if (!B || !R.mx || !R.mx.RightFingers1 || !R.bones) return;
  R.battleHands = B;
  const hr = R.bones.hand_R, hl = R.bones.hand_L, marks = hr.children.filter(c => /^blade_/.test(c.name));
  const weapon = hr.children.find(c => !c.isBone && !/^blade_/.test(c.name) && c !== R.horn && c !== R.xbow && !(cg && (c === cg.arrow || (cg.tools || []).includes(c))));
  if (weapon && weapon.visible) seat(R, 'R', hr, weapon, B.R, marks, true);
  if (R.horn) seat(R, 'R', hr, R.horn, 'wrap');
  if (cg && cg.bow && cg.bow !== R.xbow) seat(R, 'L', hl, cg.bow, B.L);
  if (cg && cg.tools) cg.tools.forEach(t => seat(R, t.parent === hl ? 'L' : 'R', t.parent, t, 'hold', [], true));
}
// HAND2: the shapes his hands take now: a pose's own, hand by hand, over his battle hands (his duel ones in a duel)
export function handsNow(R, u, pose) {
  const B = R.battleHands, b0 = B ? (u && u.duelId && B.duel ? B.duel : B) : null, G = R.gripShape;
  const base = b0 && G ? { R: b0.R === 'hold' && G.R ? G.R : b0.R, L: b0.L === 'hold' && G.L ? G.L : b0.L } : b0; // (HAND2: a hold, as fitted to what he holds)
  if (!pose) return base; if (typeof pose === 'string') return pose;
  return base ? { R: pose.R || base.R, L: pose.L || base.L } : pose;
}
// HAND2: where a hand closes round a handle now, in the world (Otho's crossbow stock goes there); null without hand bones
export function gripWorld(R, side) {
  if (!R.mx || !R.mx[SIDES[side] + 'Fingers1']) return null;
  const at = (R.gripAt || (R.gripAt = {}))[side] || (R.gripAt[side] = gripCentre(R, side, 'hold')); if (!at) return null;
  return R.mx[SIDES[side] + 'Hand'].localToWorld(at.clone());
}
