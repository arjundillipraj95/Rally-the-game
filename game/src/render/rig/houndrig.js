// (HOUND1) the Gatehound's skeleton (models/hound.glb, tools/models/hound/build_hound.py), posed by code: a set of numbers
// (POSE) eased from one move to the next, the body's bones turned by them, and each leg bent so its paw stays where the
// pose puts it. Sizes are the model's own (.62 to its ears); render/hound.js scales it. Drawing only.
import * as THREE from 'three';

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const LEGS = ['frontL', 'frontR', 'backL', 'backR'], BODY = ['body', 'chest', 'neck', 'head', 'jaw', 'tail1', 'tail2'];
// y: body's rise; z: and forward; pitch, roll: the whole body about its middle; the rest [nose down +, turn, tilt] in rad, a bone;
// paws: [out, up, ahead] of where each stands
export const rest = () => ({ y: 0, z: 0, pitch: 0, roll: 0, chest: [0, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], jaw: [-.38, 0, 0], tail1: [0, 0, 0], tail2: [0, 0, 0], frontL: [0, 0, 0], frontR: [0, 0, 0], backL: [0, 0, 0], backR: [0, 0, 0] });
const _a = V(), _b = V(), _q = Q(), _p = Q(), _e = new THREE.Euler(), _m = new THREE.Matrix4();

// (DRAGON1: body: its own list of bones, mid: the height the whole body tilts about)
export function houndRig(scene, body = BODY, mid = .32) {
  const root = new THREE.Group(), tilt = new THREE.Group(); root.add(tilt); tilt.add(scene); const B = {}, L = {}; scene.traverse(o => { if (o.isBone) B[o.name] = o; if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; } });
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), at = b => V().setFromMatrixPosition(_m.multiplyMatrices(inv, b.matrixWorld)), q = b => { const r = Q(); _m.multiplyMatrices(inv, b.matrixWorld).decompose(V(), r, V()); return r; };
  const R = { root, tilt, B, L, body, mid, P: rest(), local: {}, pq: {} };
  for (const n of body) if (B[n]) { R.local[n] = B[n].quaternion.clone(); R.pq[n] = q(B[n].parent); }
  for (const k of LEGS) { const l = B['leg_' + k], n = B['knee_' + k], p = B['paw_' + k], A = at(l), K = at(n), W = at(p); L[k] = { l, n, p, W, l1: A.distanceTo(K), l2: K.distanceTo(W), d1: K.clone().sub(A).normalize(), d2: W.clone().sub(K).normalize(), ql: q(l), qn: q(n), qp: q(p), back: k[0] === 'f' ? -1 : 1 }; }
  return R;
}
// bone n turned by r, about the model's own axes
function spin(R, n, r) { const b = R.B[n]; if (!b) return; const pq = R.pq[n]; _q.setFromEuler(_e.set(r[0], r[1], r[2], 'YXZ')); b.quaternion.copy(_p.copy(pq).invert()).multiply(_q).multiply(pq).multiply(R.local[n]); }
const setW = (R, b, wq, rootInv) => { const p = Q(); _m.multiplyMatrices(rootInv, b.parent.matrixWorld).decompose(_a, p, _b); b.quaternion.copy(p.invert()).multiply(wq); b.updateMatrixWorld(true); };
// (BOSSART) R.lag { bone: [stiffness rad/s, damping] }: a bone on a spring: it comes late, swings past and settles
function trail(R, n, want, dt) {
  const [w, z] = R.lag[n], P = R.P[n], v = (R.vel || (R.vel = {}))[n] || (R.vel[n] = [0, 0, 0]), N = Math.max(1, Math.ceil(dt * w / .35)), h = dt / N;
  for (let s = 0; s < N; s++) for (let i = 0; i < 3; i++) { v[i] += ((want[i] - P[i]) * w * w - v[i] * 2 * z * w) * h; P[i] += v[i] * h; }
}
// ease the pose toward `want` (rate a second) and set the bones
export function poseHound(R, want, rate, dt) {
  const P = R.P, k = Math.min(1, 1 - Math.exp(-rate * dt));
  for (const n in want) { if (P[n] === undefined) P[n] = Array.isArray(want[n]) ? want[n].slice() : want[n]; if (R.lag && R.lag[n]) trail(R, n, want[n], dt); else if (Array.isArray(want[n])) for (let i = 0; i < 3; i++) P[n][i] += (want[n][i] - P[n][i]) * k; else P[n] += (want[n] - P[n]) * k; }
  const mid = R.mid; R.tilt.position.set(0, P.y, P.z); R.tilt.rotation.set(0, 0, 0); R.tilt.position.y += mid; R.tilt.rotation.set(P.pitch, 0, P.roll); R.tilt.children[0].position.y = -mid;
  for (const n of R.body) if (n !== 'body' && P[n]) spin(R, n, P[n]);
  R.root.updateMatrixWorld(true); const inv = R.root.matrixWorld.clone().invert();
  for (const g of LEGS) { const L = R.L[g], o = P[g], H = V().setFromMatrixPosition(_m.multiplyMatrices(inv, L.l.matrixWorld)), T = V().set(L.W.x + o[0] * Math.sign(L.W.x), L.W.y + o[1], L.W.z + o[2]);
    const d = T.clone().sub(H), D = Math.min(Math.max(d.length(), Math.abs(L.l1 - L.l2) + .01), L.l1 + L.l2 - .002); d.normalize();
    const a = (L.l1 * L.l1 - L.l2 * L.l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L.l1 * L.l1 - a * a)), bend = V().set(0, 0, L.back); bend.addScaledVector(d, -bend.dot(d)).normalize(); // (elbows back, the hind knees ahead)
    const K = H.clone().addScaledVector(d, a).addScaledVector(bend, h), E = H.clone().addScaledVector(d, D);
    setW(R, L.l, Q().setFromUnitVectors(L.d1, K.clone().sub(H).normalize()).multiply(L.ql), inv); setW(R, L.n, Q().setFromUnitVectors(L.d2, E.clone().sub(K).normalize()).multiply(L.qn), inv);
    setW(R, L.p, _q.setFromAxisAngle(_a.set(1, 0, 0), Math.max(0, o[1]) * 5).multiply(L.qp).clone(), inv); } // (a lifted paw hangs)
}
// the paws' walk: ph 0..1, A half a stride, lift, gallop (front pair, then back pair)
export function gait(P, ph, A, lift, gallop) {
  const off = gallop ? { frontL: 0, frontR: .1, backL: .5, backR: .6 } : { frontL: 0, backR: .05, frontR: .5, backL: .55 }, duty = gallop ? .4 : .6;
  for (const k of LEGS) { const t = ((ph + off[k]) % 1 + 1) % 1, st = t < duty, u = st ? t / duty : (t - duty) / (1 - duty); P[k][2] += st ? A * (1 - 2 * u) : -A * Math.cos(Math.PI * u); P[k][1] += st ? 0 : lift * Math.sin(Math.PI * u); }
}
