// (AIM1, Arjun 27 Nov) Aiming a move that lands on one enemy (Pounce, the Hunt, Eagle's fall), as Unite shows it:
// - a ring on the ground round you: the move's reach (on the wolf or the horse, its riding reach);
// - a soft red ring under everyone it could land on; champions a bigger, brighter one (they win the snap);
// - the one it will land on: a pulsing red ring under his feet and a curved arc from you to him (the leap);
// - nobody it could land on: the arc goes grey; for Pounce and the Hunt letting go then cancels (no recharge).
// Drawing only: who it lands on is asked of the move's own rules (core/sim/sigrun.js, eagle.js).
import * as THREE from 'three';
import { G, isEnemy } from '../core/state.js';
import { scene } from '../render/scene.js';
import { groundY } from '../core/world.js';
import { pounceTarget, huntTarget, huntable } from '../core/sim/sigrun.js';
import { lockAt } from '../core/sim/eagle.js';
import { decal, place, drop, dropBarrier, ringTex } from '../render/fxkit.js';

const RED = 0xff4a3a, GREY = 0x9a9a9a;
// which moves: 'pounce' | 'hunt' | 'eagle' | null
export function markKind(slot, d) {
  if (!d) return null;
  if (slot === 'sp1' && d.pick) return 'pounce';
  if (slot === 'ult' && d.needText && d.below) return 'hunt';
  if (slot === 'ult' && d.lockR) return 'eagle';
  return null;
}
const reach = (p, d) => (p.mounted && d.rideRange ? d.rideRange : d.range);
const seen = (p, o) => !o.dead && !o.rest && isEnemy(o, p) && !(o.fog && o.bush >= 0);
// who it could land on, and who it will, for an aim point `at` (null: a tap)
export function marksFor(p, kind, d, at) {
  const R = reach(p, d), inR = o => Math.hypot(o.x - p.x, o.z - p.z) <= R + (o.r || 0);
  if (kind === 'pounce') return { R, list: G.units.filter(o => seen(p, o) && inR(o)), tg: pounceTarget(p, at, d, !at) };
  if (kind === 'hunt') return { R, list: G.units.filter(o => huntable(p, o, d)), tg: huntTarget(p, d, at || { tap: true }) };
  const list = G.units.filter(o => seen(p, o) && o.leader && inR(o));
  return { R, list, tg: at ? lockAt(p, at.x, at.z, d.lockR) : null };
}
// a drag with nobody to land on: let go cancels it (Pounce and the Hunt; Eagle's fall still leaps to the spot)
export const cancelsEmpty = kind => kind === 'pounce' || kind === 'hunt';

let range = null, lock = null, arc = null, arcKey = '';
const small = new Map(); // unit id -> ring
function ringOf(o) {
  let m = small.get(o.id); const w = o.leader ? 3 : 1.8;
  if (!m) { m = decal(ringTex, w, w, { add: false, from: .5, opacity: o.leader ? 1 : .8, color: o.leader ? 0xff2a1a : RED }); small.set(o.id, m); }
  return m;
}
// the leap: a thin tube from her feet over to him, `h` m high at its middle
function drawArc(p, x, z, h, ok) {
  const key = `${p.x.toFixed(1)},${p.z.toFixed(1)},${x.toFixed(1)},${z.toFixed(1)},${ok}`;
  if (arc && key === arcKey) return; arcKey = key;
  if (arc) { scene.remove(arc); arc.geometry.dispose(); arc.material.dispose(); }
  const y0 = groundY(p.x, p.z) + .3, y1 = groundY(x, z) + .3;
  const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(p.x, y0, p.z), new THREE.Vector3((p.x + x) / 2, Math.max(y0, y1) + h, (p.z + z) / 2), new THREE.Vector3(x, y1, z));
  arc = new THREE.Mesh(new THREE.TubeGeometry(c, 24, .12, 8, false), new THREE.MeshBasicMaterial({ color: ok ? 0xff5a3c : GREY, transparent: true, opacity: ok ? 1 : .55, depthTest: false, depthWrite: false }));
  arc.renderOrder = 4; arc.frustumCulled = false; scene.add(arc);
}
export function drawMarks(p, kind, d, at) {
  const M = marksFor(p, kind, d, at), t = performance.now() / 1000;
  if (!range || Math.abs(range.userData.R - M.R) > .05) { drop(range); range = decal(ringTex, M.R * 2, M.R * 2, { add: false, from: .5, opacity: .5, color: 0xffd0c0 }); range.userData.R = M.R; }
  place(range, p.x, p.z, 0, .12);
  const keep = new Set();
  for (const o of M.list) { if (o === M.tg) continue; keep.add(o.id); place(ringOf(o), o.x, o.z, 0, .13); }
  for (const [id, m] of small) if (!keep.has(id)) { drop(m); small.delete(id); }
  if (M.tg) {
    if (!lock) { lock = decal(ringTex, 3.6, 3.6, { add: false, from: .5, opacity: 1, color: 0xff1a0a }); lock.add(decal(ringTex, 2.2, 2.2, { add: true, from: .5, opacity: .9, color: 0xffb070 })); lock.children[0].position.set(0, .01, 0); }
    const k = 1 + .15 * Math.sin(t * 10); lock.scale.set(k, 1, k); lock.material.opacity = .75 + .25 * Math.sin(t * 10);
    place(lock, M.tg.x, M.tg.z, 0, .15);
  } else if (lock) { dropBarrier(lock); lock = null; }
  const end = M.tg || at || { x: p.x + Math.sin(p.face) * M.R, z: p.z + Math.cos(p.face) * M.R };
  drawArc(p, end.x, end.z, kind === 'eagle' ? 3 : 1.4, !!M.tg || kind === 'eagle');
  return M;
}
export function clearMarks() {
  drop(range); dropBarrier(lock); range = lock = null;
  for (const m of small.values()) drop(m); small.clear();
  if (arc) { scene.remove(arc); arc.geometry.dispose(); arc.material.dispose(); arc = null; arcKey = ''; }
}
