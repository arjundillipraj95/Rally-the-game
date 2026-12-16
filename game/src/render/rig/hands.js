// HAND1: a champion's fingers. Bodies with hand bones (<Side>Fingers1/2, <Side>Thumb1/2, added by
// tools/models/hands.mjs) close or open their hands to a shape from config/hands.js; the clips never move these bones.
// Each bone turns about its own x axis (+ closes). Bodies without the bones are left as they are.
import * as THREE from 'three';
import { HAND_SHAPES, BATTLE_HANDS } from '../../config/hands.js';
const PARTS = ['Fingers1', 'Fingers2', 'Thumb1', 'Thumb2'], X = new THREE.Vector3(1, 0, 0), _q = new THREE.Quaternion();
const SIDES = { R: 'Right', L: 'Left' };

// shapes: { R: name, L: name } (or one name for both); null puts the hands back as the model has them
export function setHands(R, shapes) {
  if (!R.mx || !R.mx.RightFingers1) return;
  if (!shapes && !R.handsOn) return;
  R.handsOn = !!shapes;
  for (const s of ['R', 'L']) {
    const want = shapes && HAND_SHAPES[typeof shapes === 'string' ? shapes : shapes[s]];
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
// slide = false: not along the socket's z (a sword or axe keeps its reach: it moves across its handle, not along it)
function seat(R, side, sock, piece, shape, withIt = [], slide = true) {
  const C = gripCentre(R, side, shape); if (!C) return;
  sock.updateMatrix(); const d = C.sub(piece.position.clone().applyMatrix4(sock.matrix)).applyQuaternion(sock.quaternion.clone().invert()).multiplyScalar(1 / sock.scale.x);
  if (!slide) d.z = 0;
  for (const o of [piece, ...withIt]) o.position.add(d);
  (R.held || (R.held = [])).push({ side, piece, shape, slide }); // (what sits where, for the checks)
}
// HAND2: a champion's battle hands (config BATTLE_HANDS), and what he holds seated in them: his sword or axe (and the marks
// its swoosh follows), her bow, Otho's duel tools, Hrolf's horn. Otho's crossbow is placed by its own aim (heroes.js).
export function gripHands(R, cl, cg) {
  const B = cl && BATTLE_HANDS[cl.model]; if (!B || !R.mx || !R.mx.RightFingers1 || !R.bones) return;
  R.battleHands = B;
  const hr = R.bones.hand_R, hl = R.bones.hand_L, marks = hr.children.filter(c => /^blade_/.test(c.name));
  const weapon = hr.children.find(c => !c.isBone && !/^blade_/.test(c.name) && c !== R.horn && c !== R.xbow && !(cg && (c === cg.arrow || (cg.tools || []).includes(c))));
  if (weapon && weapon.visible) seat(R, 'R', hr, weapon, B.R, marks, false);
  if (R.horn) seat(R, 'R', hr, R.horn, 'wrap');
  if (cg && cg.bow && cg.bow !== R.xbow) seat(R, 'L', hl, cg.bow, B.L);
  if (cg && cg.tools) cg.tools.forEach(t => seat(R, t.parent === hl ? 'L' : 'R', t.parent, t, 'grip'));
}
// HAND2: the shapes his hands take now: a pose's own, hand by hand, over his battle hands (his duel ones in a duel)
export function handsNow(R, u, pose) {
  const B = R.battleHands, base = B ? (u && u.duelId && B.duel ? B.duel : B) : null;
  if (!pose) return base; if (typeof pose === 'string') return pose;
  return base ? { R: pose.R || base.R, L: pose.L || base.L } : pose;
}
