// Battle rules: OTHO4 Otho's fabri repair (design doc, Otho tab, section 4; agreed 9 Dec). An idle fabri (no enemy in
// his bow's reach, not hit in the last `hitStop` s) walks to the nearest damaged friendly machine, gate or Autootho
// within `near` m and repairs it at his rate (10 a second; Toolkit 15; Heavy Bolts +50%), at most `perTarget` on one.
// Order: the Giant Ballista, scorpions, the Wind-up Cart, Autootho and the Mega, gates. Autootho and the Mega only out of
// combat (no blow dealt or taken for `calm` s). Gates: only damaged plates, never a broken gate (that is the castle's
// level III Repair). Dragging the army order onto a friendly machine, gate or unit sends them (orderRepair). Host and solo.
import { G, colorOf } from '../state.js';
import { gatesOf, plateHp, applyCastleGates } from './forts.js';
import { go, faceTo } from './move.js';
import { speedOf } from './army.js';
import { fx, spark } from './util.js';
import { champOf } from '../../champions/index.js';
import { horseMax } from './army.js';
import { groundY } from '../world.js';
import { tally } from './othoNet.js';

export const REPAIR = { near: 8, perTarget: 3, hitStop: 2, calm: 3, at: 1.9, idle: 10 };
const side = ti => G.ALLY[colorOf(ti)];
const calm = o => G.T - (o.lastHit ?? -9) > REPAIR.calm && G.T - (o.lastSwingT ?? o.atkT ?? -9) > REPAIR.calm && !(o.fd < 2.2);
// a damaged gate's top: up to the top of the plate it is on (plates knocked off stay off)
const plateTop = (st, gi) => { const p = plateHp(gi), hp = Math.max(0, st.hp[gi] || 0); return Math.min(st.max[gi] || 0, Math.ceil(hp / p - 1e-6) * p); };
// every repair target of side `a` as { key, x, z, r, pri, need(), add(n) }
function targets(ti) {
  const a = side(ti), out = [];
  for (const w of G.wtowers || []) if (w.mk && w.a === a && w.hp > 0 && w.hp < w.max) out.push({ key: 'm' + w.id, x: w.x, z: w.z, r: .9, pri: w.mk === 'gb' ? 0 : 1, need: () => w.hp > 0 && w.hp < w.max, add: n => { w.hp = Math.min(w.max, w.hp + n); } });
  for (const s of G.teams) { const L = s && s.leader; if (!L || L.dead || side(L.ti) !== a || !(champOf(L.ti).mount || {}).cart || !L.mounted) continue;
    const mx = horseMax(L.ti); if (L.horseHp < mx) out.push({ key: 'c' + L.id, x: L.x, z: L.z, r: 1, pri: 2, need: () => L.mounted && L.horseHp < horseMax(L.ti), add: n => { L.horseHp = Math.min(horseMax(L.ti), L.horseHp + n); } }); }
  for (const o of G.units) if (!o.dead && o.auto && side(o.ti) === a && o.hp < o.max && calm(o)) out.push({ key: 'u' + o.id, x: o.x, z: o.z, r: o.r || .6, pri: 3, need: () => !o.dead && o.hp < o.max && calm(o), add: n => { o.hp = Math.min(o.max, o.hp + n); } });
  for (const cw of (G.layout && G.layout.cwalls) || []) { const st = G.cgates && G.cgates[cw.hid], h = G.holds && G.holds[cw.hid]; if (!st || !h || h.owner !== a) continue;
    for (const g of gatesOf(cw)) { const gi = g.gi; if ((st.broken >> gi) & 1) continue; if ((st.hp[gi] || 0) >= plateTop(st, gi) - .5) continue;
      out.push({ key: 'g' + cw.hid + '_' + gi, x: g.x, z: g.z, r: 1.4, pri: 4, need: () => !((st.broken >> gi) & 1) && (st.hp[gi] || 0) < plateTop(st, gi) - .5, add: n => { st.hp[gi] = Math.min(plateTop(st, gi), (st.hp[gi] || 0) + n); applyCastleGates(); } }); } }
  return out;
}
// (drag-to-repair) is there something of side `ti`'s to repair at (x, z) (any phone: what it can see)
export const repairSpot = (ti, x, z) => targets(ti).some(t => Math.hypot(t.x - x, t.z - z) < 4);
// (drag-to-repair) side `ti`'s fabri sent to the friendly thing nearest (x, z): true if there was one
export function orderRepair(ti, x, z) {
  const T = targets(ti).sort((p, q) => Math.hypot(p.x - x, p.z - z) - Math.hypot(q.x - x, q.z - z))[0];
  if (!T || Math.hypot(T.x - x, T.z - z) > 4) return false;
  const s = G.teams[ti]; s.repOrder = { key: T.key, until: G.T + 20 }; return true;
}
// each step: every fabri's job (host and solo); thinkSoldier asks fabriWork first
export function fabriTick() {
  if (G.role === 'client') return;
  const by = new Map();
  for (const [ti, s] of G.teams.entries()) {
    if (!s || !s.active || !champOf(ti).fabri) continue;
    const men = G.units.filter(u => !u.dead && u.fabri && u.ti === ti); if (!men.length) continue;
    const T = targets(ti), ord = s.repOrder && s.repOrder.until > G.T ? s.repOrder.key : null;
    for (const u of men) {
      u.repTg = null;
      if (G.T - (u.lastHit ?? -9) < REPAIR.hitStop || u.routing || s.routT > 0) continue; // (hit: he stops and shoots back)
      const busy = u.foe && !u.foe.dead && u.fd <= (u.range || 16); if (busy && !ord) continue;
      let pick = ord ? T.find(t => t.key === ord) : null;
      if (!pick) pick = T.filter(t => (by.get(t.key) || 0) < REPAIR.perTarget && Math.hypot(t.x - u.x, t.z - u.z) < REPAIR.near + t.r)
        .sort((p, q) => p.pri - q.pri || Math.hypot(p.x - u.x, p.z - u.z) - Math.hypot(q.x - u.x, q.z - u.z))[0];
      if (!pick || (by.get(pick.key) || 0) >= REPAIR.perTarget) continue;
      by.set(pick.key, (by.get(pick.key) || 0) + 1); u.repTg = pick;
    }
    if (ord && !T.some(t => t.key === ord)) s.repOrder = null; // (done: it's whole)
  }
}
// a fabri at work this step (from thinkSoldier): walk up, tap with the hammer, +n a second. False: no job.
export function fabriWork(u, dt) {
  const t = u.repTg; if (!t || !t.need()) { u.repTg = null; return false; }
  const d = Math.hypot(t.x - u.x, t.z - u.z) - t.r;
  if (d > REPAIR.at) { go(u, t.x, t.z, speedOf(u), dt, t.r + REPAIR.at * .7); return true; }
  faceTo(u, t.x, t.z, dt, 8); u.aim = false; u.vx = u.vz = 0;
  const n = (u.repair || 10) * dt; t.add(n); u.repN = (u.repN || 0) + n; u.repairing = G.T;
  if (u.swing <= 0 && (u.tapT || 0) < G.T) { u.swing = .3; u.swingKind = 0; u.tapT = G.T + .5; spark(t.x, groundY(t.x, t.z) + 1.1, t.z, '#ffd27a', 3); }
  if (u.repN >= (u.repair || 10)) { tally('repair'); fx('fxmsg', { k: 'fxrepair', u, q: `${Math.round(u.repN)},${t.x.toFixed(1)},${t.z.toFixed(1)}` }); u.repN = 0; }
  return true;
}
