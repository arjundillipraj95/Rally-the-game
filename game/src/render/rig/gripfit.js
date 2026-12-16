// HAND2: a held piece fitted into a champion's closed hand, from his own skin. The hand is closed some way from relaxed
// toward `hold`; where its fingers, thumb and palm leave a hole round the handle's line, the handle's line goes through the
// middle of it; and the hand closes only as far as the handle is thick, so the fingers touch it and don't sink in.
// Worked out once per body, hand and piece (the same on every copy of him), in the hand bone's own space.
import * as THREE from 'three';
import { HAND_SHAPES } from '../../config/hands.js';
const SIDES = { R: 'Right', L: 'Left' }, PARTS = ['Fingers1', 'Fingers2', 'Thumb1', 'Thumb2'], X = new THREE.Vector3(1, 0, 0), _q = new THREE.Quaternion();
const LEVELS = [1, .9, .8, .7, .6], STEP = .002, REACH = .045, SLAB = .05, SECTORS = 8, AROUND = 5, TOUCH = .7; // (a hold presses in a little: better than a gap)

const shapeAt = k => HAND_SHAPES.relaxed.map((r, i) => r + (HAND_SHAPES.hold[i] - r) * k);
function pose(R, side, w) { PARTS.forEach((p, i) => { const b = R.mx[SIDES[side] + p], u = b.userData; if (!u.q0) { u.q0 = b.quaternion.clone(); if (u.curl == null) u.curl = 0; } b.quaternion.copy(u.q0); if (w) b.quaternion.multiply(_q.setFromAxisAngle(X, w[i] - u.curl)); }); }
// the hand's skin (the hand bone's and its finger bones'), in the hand bone's space, as it is posed now
function handSkin(R, side) {
  const S = SIDES[side], hand = R.mx[S + 'Hand'], inv = new THREE.Matrix4().copy(hand.matrixWorld).invert(), out = [], v = new THREE.Vector3();
  R.root.traverse(m => { if (!m.isSkinnedMesh) return; const sk = m.skeleton, J = m.geometry.attributes.skinIndex, W = m.geometry.attributes.skinWeight;
    const mine = sk.bones.map(b => b.name === S + 'Hand' || b.name.startsWith(S + 'Fingers') || b.name.startsWith(S + 'Thumb'));
    for (let i = 0; i < J.count; i++) { const w = (mine[J.getX(i)] ? W.getX(i) : 0) + (mine[J.getY(i)] ? W.getY(i) : 0) + (mine[J.getZ(i)] ? W.getZ(i) : 0) + (mine[J.getW(i)] ? W.getW(i) : 0); if (w < .5) continue;
      m.getVertexPosition(i, v); out.push(m.localToWorld(v).applyMatrix4(inv).clone()); } });
  return out;
}
// the piece's own points, in the hand bone's space
function pieceSkin(piece, hand) {
  const inv = new THREE.Matrix4().copy(hand.matrixWorld).invert(), out = [], v = new THREE.Vector3();
  piece.traverse(m => { if (!m.isMesh || !m.visible) return; const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) out.push(v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv).clone()); });
  return out;
}
// the middle of the biggest hole the hand leaves round a line along `a` near `c` (closed in on at least AROUND of SECTORS sides)
function hole(pts, c, a) {
  const u = new THREE.Vector3(1, 0, 0); if (Math.abs(u.dot(a)) > .9) u.set(0, 1, 0); u.addScaledVector(a, -u.dot(a)).normalize(); const v = new THREE.Vector3().crossVectors(a, u);
  const P = []; for (const p of pts) { const w = p.clone().sub(c); if (Math.abs(w.dot(a)) < SLAB) P.push([w.dot(u), w.dot(v)]); }
  let best = null; const n = Math.round(REACH / STEP);
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    const x = i * STEP, y = j * STEP; let d = 1e9, nx = 0, ny = 0; for (const [px, py] of P) { const e = Math.hypot(px - x, py - y); if (e < d) { d = e; nx = px - x; ny = py - y; } }
    if (best && d <= best.d) continue;
    const s = new Set(); for (const [px, py] of P) if (Math.hypot(px - x, py - y) < d + .025) s.add(Math.floor((Math.atan2(py - y, px - x) + Math.PI) / (2 * Math.PI) * SECTORS) % SECTORS);
    if (s.size >= AROUND) best = { d, p: c.clone().addScaledVector(u, x).addScaledVector(v, y), near: u.clone().multiplyScalar(nx).addScaledVector(v, ny).normalize() };
  }
  return best;
}
// fit one piece: returns { shape (4 turns), move (in the hand's space) } or null. axis: the handle's line in the hand's space
// (from its own z, or, when null, the way the piece's points run near the hand); near: a point in the hand to start from
export function fitGrip(R, side, piece, axis, near) {
  const hand = R.mx[SIDES[side] + 'Hand']; R.root.updateMatrixWorld(true);
  const pts = pieceSkin(piece, hand); if (!pts.length) return null;
  let a = axis, o;
  if (a) { o = new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(hand.matrixWorld).invert().multiply(piece.matrixWorld)); o.addScaledVector(a, near.clone().sub(o).dot(a)); } // (a sword, axe or tool: made along its own z through its grip)
  else { // the main line of its points near the hand (a bow's grip)
    const close = pts.filter(p => p.distanceTo(near) < .04); if (close.length < 6) return null;
    o = close.reduce((q, p) => q.add(p), new THREE.Vector3()).multiplyScalar(1 / close.length);
    const C = [0, 0, 0, 0, 0, 0]; for (const p of close) { const d = p.clone().sub(o); C[0] += d.x * d.x; C[1] += d.x * d.y; C[2] += d.x * d.z; C[3] += d.y * d.y; C[4] += d.y * d.z; C[5] += d.z * d.z; }
    a = new THREE.Vector3(1, 1, 1); for (let k = 0; k < 30; k++) a.set(C[0] * a.x + C[1] * a.y + C[2] * a.z, C[1] * a.x + C[3] * a.y + C[4] * a.z, C[2] * a.x + C[4] * a.y + C[5] * a.z).normalize();
  }
  // how thick the handle is: the thinnest part of it round its line (a low share of its points' distances from the line)
  const rad = pts.map(p => { const w = p.clone().sub(o); return w.addScaledVector(a, -w.dot(a)).length(); }).sort((x, y) => x - y);
  const r = Math.max(.006, rad[Math.floor(rad.length * .12)] || .015);
  let got = null;
  for (const k of LEVELS) { // from shut, opening until the hole holds the handle
    const w = shapeAt(k); pose(R, side, w); R.root.updateMatrixWorld(true);
    const h = hole(handSkin(R, side), o, a); if (!h) continue;
    if (h.d >= r * TOUCH) { got = { shape: w, p: h.p, d: h.d, k, near: h.near, r }; break; }
    if (!got || h.d > got.d) got = { shape: w, p: h.p, d: h.d, k, near: h.near, r }; // (none holds it: the roomiest)
  }
  pose(R, side, null); R.root.updateMatrixWorld(true);
  if (!got) return null;
  const gap = got.d - got.r; if (gap > 0) got.p.addScaledVector(got.near, gap); // (a thin handle: pressed against the nearest side of the hole, not floating in it)
  const off = got.p.clone().sub(o); off.addScaledVector(a, -off.dot(a)); // (across the handle only: it keeps its reach)
  return { shape: got.shape, move: off, r, hole: got.d, k: got.k, at: got.p }; // (at: where the handle's line passes through his hand)
}
