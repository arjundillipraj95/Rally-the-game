// POSE1 (Arjun 3 Dec) a move's body pose, laid over the clips: each pose (config/poses.js) is keyframes of turns per
// bone of the shared skeleton, eased between keys. A turn is [pitch, yaw, roll] (rad) about the CHAMPION's own axes,
// whatever the clip has done to the bone: pitch about his left-right line (+ tips the top of a spine forward, swings a
// hanging arm back), yaw about up (+ to his left), roll about his forward line (+ tips toward his right). Set by the render
// side on every phone: unit.posefx = { name, t: G.T, until? } (until: hold the last key to then). Runs after the clips.
import * as THREE from 'three';
import { POSES } from '../../config/poses.js';
import { setHands, handsNow } from './hands.js';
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
function prop(R, on) {
  if (!R.horn || !!R.propOn === on) return; R.propOn = on; R.horn.visible = on;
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
  const P = u.posefx; if (!P || !R.mx) { if (R.propOn) prop(R, false); if (R.hidOn) empty(R, false); setHands(R, handsNow(R, u, null)); return; } // (HAND2: his battle hands)
  const turns = poseAt(P, T); if (!turns) { u.posefx = null; prop(R, false); empty(R, false); setHands(R, handsNow(R, u, null)); return; }
  prop(R, POSES[P.name].prop === 'horn'); empty(R, !!POSES[P.name].hide); setHands(R, handsNow(R, u, POSES[P.name].hands)); // (HAND1) (HAND2: over his battle hands)
  const D = POSES[P.name]; if (!turns.size && !D.aim) return;
  top.updateMatrixWorld(true); top.getWorldQuaternion(_r);
  for (const [n, v] of turns) {
    const bone = R.mx[n]; if (!bone || !bone.parent) continue;
    bone.parent.updateWorldMatrix(true, false); bone.parent.getWorldQuaternion(_p);
    for (let i = 0; i < 3; i++) { if (!v[i]) continue;
      _a.copy(AX[i]).applyQuaternion(_r); // (his axis, in the world)
      _q.setFromAxisAngle(_a, v[i]); // (the turn in the world) -> in the parent's space, on the bone
      bone.quaternion.premultiply(_q.premultiply(_p.clone().invert()).multiply(_p));
    }
    bone.updateMatrixWorld(true);
  }
  if (D.aim) aimBones(R, D.aim, top, D.aimYaw || 0);
}
// (HOME2) a pose's `aim`: some bones pointed straight along a direction in the champion's own frame (x his left, y up,
// z ahead), whatever the clip had: e.g. arms crossed. Parents first (the upper arm, then the forearm).
const _yq = new THREE.Quaternion(), _Y = new THREE.Vector3(0, 1, 0), _w = new THREE.Vector3(), _c = new THREE.Vector3(), _t = new THREE.Vector3(), _bw = new THREE.Quaternion(), _aq = new THREE.Quaternion();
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
    bone.quaternion.copy(_p.invert().multiply(_aq.multiply(_bw))); bone.updateMatrixWorld(true);
  }
}
export const posing = u => !!(u && u.posefx);
