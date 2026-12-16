// HAND1: working hands for a champion. Adds four bones to each hand of a body file on the shared skeleton
// (game/public/models/<name>_anim.glb), and moves the hand's skin onto them:
//   <Side>Fingers1 (the knuckles: all four fingers as one), <Side>Fingers2 (the middle joints), <Side>Thumb1, <Side>Thumb2.
// Each new bone turns about its own x axis to close (+) or open (-); the game's hand shapes (config/hands.js) do that.
// Where the joints are, and which part of the hand is which, is read off each hand in HANDS below (measured by eye
// from the body: every model's hands were made in their own grip). Run from the repo, once per body:
//   (cd game && npm i --no-save @gltf-transform/core@4 playwright@1.63.0)   # helpers, not part of the game (list every --no-save one: npm drops the others)
//   node tools/models/hands.mjs titus
// It refuses a body that already has finger bones. The clips need nothing: they never move these bones.
import { NodeIO } from '../../game/node_modules/@gltf-transform/core/dist/index.js';
import * as THREE from '../../game/node_modules/three/build/three.module.js';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// per body, per hand: positions in the hand's own frame, metres from the wrist joint:
//   a: along the forearm (out past the wrist), f: forward (the thumb's side, towards the index finger), u: up.
// k1/k2: the knuckles and middle joints (the middle of the four fingers); t1/t2: the thumb's base and middle joint.
// fingers: skin past the knuckles (a > ka, below u < ku); its tip part: farther than r2 from k1 (a-u plane).
// thumb: skin with f > tf, a < ta, u < tu; its tip part below tu2.
// (HAND2) newer entries describe the parts by their lines instead, which suits hands that hang or curl: fingers are the skin
// within kr of the knuckle line's slab (no more than kw to either side), from kb before the knuckles (ka/ku set to 1 turn the
// first rule off); their tip part is past the middle joints. The thumb is the skin within tr of its line, from tb before its base.
// Those fingers close towards the palm (their line turned a quarter towards the forearm), not straight down.
// Only skin the hand bone already carries is moved.
// rest: how closed each bone already is in the model (radians from a flat hand: fingers 1, 2, thumb 1, 2), written on the
// bone (extras.curl) so the game's shapes, which are measured from flat, come out the same on every body.
const HANDS = {
  titus: {
    Right: { k1: [.026, .06, -.012], k2: [.045, .06, -.04], t1: [-.012, .125, -.04], t2: [-.025, .13, -.075], ka: .021, ku: .005, r2: .03, tf: .105, ta: -.008, tu: -.035, tu2: -.068, rest: [.7, .5, .4, .3] },
    Left: { k1: [.045, .06, -.012], k2: [.07, .06, -.03], t1: [-.012, .12, -.045], t2: [-.015, .12, -.08], ka: .04, ku: .01, r2: .028, tf: .105, ta: .003, tu: -.045, tu2: -.075, rest: [.3, .3, .25, .2] },
  },
  hrolf: { // (HAND2)
    Right: { k1: [.035, .135, .02], k2: [.06, .135, -.005], t1: [0, .155, -.005], t2: [-.02, .165, -.045], ka: .028, ku: .045, r2: .025, kr: .03, kb: .01, tf: .125, ta: .02, tu: .015, tu2: -.035, rest: [.6, .6, .3, .3] },
    Left: { k1: [.04, .13, .015], k2: [.08, .13, -.005], t1: [.0, .16, -.02], t2: [.015, .17, -.05], ka: .035, ku: .045, r2: .04, kr: .03, kb: .01, tf: .14, ta: .03, tu: -.0, tu2: -.04, rest: [.3, .3, .3, .3] },
  },
  devi: { // (HAND2)
    Right: { k1: [.035, .075, -.03], k2: [.055, .08, -.06], t1: [.04, .08, -.01], t2: [.066, .095, -.024], ka: 1, ku: 1, r2: 1, kr: .04, kb: .008, kw: .06, tr: .017, tb: .005, rest: [.4, .4, .2, .2] },
    Left: { k1: [.075, .045, -.005], k2: [.1, .055, -.025], t1: [.03, .05, -.03], t2: [.05, .075, -.05], ka: 1, ku: 1, r2: 1, kr: .045, kb: .008, kw: .06, tr: .017, tb: .005, rest: [.4, .4, .2, .2] },
  },
  sigrun: { // (HAND2)
    Right: { k1: [.025, .02, -.02], k2: [.042, .02, -.026], t1: [0, .035, -.024], t2: [.012, .04, -.035], ka: 1, ku: 1, r2: 1, kr: .022, kb: .006, kw: .045, tr: .013, tb: .004, rest: [.1, .1, .1, .1] },
    Left: { k1: [.035, .015, -.015], k2: [.06, .015, -.02], t1: [.01, .04, -.02], t2: [.022, .047, -.03], ka: 1, ku: 1, r2: 1, kr: .022, kb: .006, kw: .045, tr: .013, tb: .004, rest: [.1, .1, .1, .1] },
  },
  otho: { // (HAND2)
    Right: { k1: [.045, .13, -.005], k2: [.065, .15, -.03], t1: [.02, .08, -.025], t2: [.035, .12, -.04], ka: 1, ku: 1, r2: 1, kr: .035, kb: .008, kw: .065, tr: .016, tb: .004, rest: [.5, .5, .2, .2] },
    Left: { k1: [.085, .09, -.01], k2: [.105, .095, -.04], t1: [.02, .05, -.025], t2: [.035, .08, -.04], ka: 1, ku: 1, r2: 1, kr: .035, kb: .008, kw: .065, tr: .016, tb: .004, rest: [.5, .5, .2, .2] },
  },
};
const BLEND = .005; // (metres: each edge between parts is a soft band this wide either side)

const name = process.argv[2], spec = HANDS[name];
if (!spec) { console.error('usage: node tools/models/hands.mjs <' + Object.keys(HANDS).join('|') + '>'); process.exit(1); }
const here = dirname(fileURLToPath(import.meta.url)), file = resolve(here, '../../game/public/models/' + name + '_anim.glb');
const io = new NodeIO(), doc = await io.read(file), root = doc.getRoot(), skin = root.listSkins()[0];
const joints = skin.listJoints(), ibmAcc = skin.getInverseBindMatrices(), ibm = Array.from(ibmAcc.getArray());
const ix = n => joints.findIndex(j => j.getName() === n);
if (ix('RightFingers1') >= 0) { console.error(name + ': already has finger bones'); process.exit(1); }
const bind = n => new THREE.Matrix4().fromArray(ibm.slice(ix(n) * 16, ix(n) * 16 + 16)).invert(); // the joint, in the body's space
const smooth = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const adds = []; // per vertex weights to add, by new joint index
for (const side of ['Right', 'Left']) {
  const S = spec[side], H = bind(side + 'Hand'), hp = new THREE.Vector3().setFromMatrixPosition(H), fp = new THREE.Vector3().setFromMatrixPosition(bind(side + 'ForeArm'));
  const A = hp.clone().sub(fp).normalize(), F = new THREE.Vector3(0, 0, 1).addScaledVector(A, -A.z).normalize(), U = new THREE.Vector3().crossVectors(A, F);
  if (U.y < 0) U.negate();
  const at = ([a, f, u]) => hp.clone().addScaledVector(A, a).addScaledVector(F, f).addScaledVector(U, u);
  // a bone from p to q: y along it, x the axis it closes about (the tip goes towards `close`)
  const bone = (nm, p, q, close) => {
    const Y = q.clone().sub(p).normalize(), G = close.clone().addScaledVector(Y, -close.dot(Y)).normalize(), X = new THREE.Vector3().crossVectors(Y, G), Z = new THREE.Vector3().crossVectors(X, Y);
    const M = new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(p), local = H.clone().invert().multiply(M);
    const t = new THREE.Vector3(), r = new THREE.Quaternion(), s = new THREE.Vector3(); local.decompose(t, r, s);
    return { nm, M, t, r };
  };
  const down = U.clone().negate(), K1 = at(S.k1), K2 = at(S.k2), T1 = at(S.t1), T2 = at(S.t2);
  const fingerEnd = K2.clone().add(K2.clone().sub(K1)), thumbEnd = T2.clone().add(T2.clone().sub(T1));
  // (HAND2) fingers that hang (not along the forearm) close towards the palm: their line turned a quarter in the forearm's up plane
  const Dk = K2.clone().sub(K1).normalize(), fclose = S.kr ? A.clone().multiplyScalar(Dk.dot(U)).addScaledVector(U, -Dk.dot(A)).normalize() : down;
  const B = [bone(side + 'Fingers1', K1, K2, fclose), bone(side + 'Fingers2', K2, fingerEnd, fclose), bone(side + 'Thumb1', T1, T2, F.clone().negate()), bone(side + 'Thumb2', T2, thumbEnd, F.clone().negate())];
  const hand = joints[ix(side + 'Hand')], parentOf = [hand, null, hand, null];
  B.forEach((b, i) => {
    const node = doc.createNode(b.nm).setTranslation(b.t.toArray()).setRotation(b.r.toArray()).setScale([1, 1, 1]).setExtras({ curl: S.rest[i] });
    (parentOf[i] || B[i - 1].node).addChild(node); b.node = node; skin.addJoint(node); b.j = skin.listJoints().length - 1;
    ibm.push(...b.M.clone().invert().toArray());
    if (i % 2) { const pl = B[i - 1].M.clone().invert().multiply(b.M), t = new THREE.Vector3(), r = new THREE.Quaternion(), s = new THREE.Vector3(); pl.decompose(t, r, s); node.setTranslation(t.toArray()).setRotation(r.toArray()); }
  });
  // which skin goes where
  const k1au = [S.k1[0], S.k1[2]];
  const hj = ix(side + 'Hand');
  adds.push((p, jw) => {
    if (!jw.some(([jj, k]) => jj === hj && k > .05)) return null; // (HAND2: only skin the hand already carries)
    const v = new THREE.Vector3(...p).sub(hp); if (v.length() > .3) return null;
    const a = v.dot(A), f = v.dot(F), u = v.dot(U); if (a < -.05) return null;
    if (S.tr) { // (HAND2) the thumb: skin within tr of the line through its base and middle joint, past its base less tb
      const w = new THREE.Vector3(...p).sub(T1), D = T2.clone().sub(T1).normalize(), L = T2.distanceTo(T1), s = w.dot(D), dd = w.clone().addScaledVector(D, -s).length();
      if (s > -S.tb && dd < S.tr && s < 3 * L) { const e = smooth(s, L - BLEND, L + BLEND); return [[B[2].j, 1 - e], [B[3].j, e]]; } }
    else if (f > S.tf && a < S.ta && u < S.tu) { const e = smooth(-u, -S.tu2 - BLEND, -S.tu2 + BLEND); return [[B[2].j, 1 - e], [B[3].j, e]]; }
    let t = smooth(a, S.ka - BLEND, S.ka + BLEND) * smooth(-u, -S.ku - BLEND, -S.ku + BLEND), e = null;
    if (S.kr) { // (HAND2) also the skin within kr of the knuckle line's slab (under curled fingers), tip part by distance along it
      const w = new THREE.Vector3(...p).sub(K1), L = K2.distanceTo(K1), D = K2.clone().sub(K1).normalize(), s = w.dot(D), X = new THREE.Vector3().crossVectors(D, U).normalize(), x = w.dot(X), dd = w.clone().addScaledVector(D, -s).addScaledVector(X, -x).length();
      if (Math.abs(x) < (S.kw || .07)) t = Math.max(t, smooth(s, -S.kb - BLEND, -S.kb + BLEND) * smooth(-dd, -S.kr - BLEND, -S.kr + BLEND));
      e = smooth(s, L - BLEND, L + BLEND); }
    if (t <= 0) return null;
    if (e != null) return [[B[0].j, t * (1 - e)], [B[1].j, t * e]];
    const d = smooth(Math.hypot(a - k1au[0], u - k1au[1]), S.r2 - BLEND, S.r2 + BLEND);
    return [[B[0].j, t * (1 - d)], [B[1].j, t * d]];
  });
}
ibmAcc.setArray(new Float32Array(ibm));

let moved = 0;
for (const mesh of root.listMeshes()) for (const pr of mesh.listPrimitives()) {
  const P = pr.getAttribute('POSITION'), J = pr.getAttribute('JOINTS_0'), W = pr.getAttribute('WEIGHTS_0'); if (!J) continue;
  if (J.getComponentType() !== 5121 && J.getComponentType() !== 5123) throw new Error('unexpected joint index type');
  const p = [], j = [], w = [];
  for (let i = 0; i < P.getCount(); i++) {
    P.getElement(i, p); J.getElement(i, j); W.getElement(i, w); const jw = j.map((jj, k) => [jj, w[k]]); let add = null; for (const fn of adds) { add = fn(p, jw); if (add) break; } if (!add) continue;
    const s = add.reduce((x, [, k]) => x + k, 0); if (s <= 0) continue;
    const all = j.map((jj, k) => [jj, w[k] * (1 - s)]).concat(add.filter(([, k]) => k > 0));
    const merged = new Map(); for (const [jj, k] of all) merged.set(jj, (merged.get(jj) || 0) + k);
    const top = [...merged].sort((x, y) => y[1] - x[1]).slice(0, 4), tot = top.reduce((x, [, k]) => x + k, 0);
    while (top.length < 4) top.push([0, 0]);
    J.setElement(i, top.map(x => x[0])); W.setElement(i, top.map(x => x[1] / tot)); moved++;
  }
}
await io.write(file, doc);
console.log(`${name}: 8 hand bones added, ${moved} skin points moved -> ${file}`);
