// Battle rules: OTHO2 Otho's Net (design doc, Otho tab, section 3; agreed 9 Dec). A rope net thrown up to its range lands
// and arms; it lies on the ground, subtle but always visible, until replaced (two of his at a time) or sprung. It snaps
// on the first enemies inside, up to `places` army places (a champion 1, a soldier his places, the Mega 5): `dmg`, then a
// `hold` s hold: they can't move or attack and take +`taken` damage from everyone (eagle.js takenX). A mounted champion
// is held with his mount. Re-catching is allowed. Stops Titus's Ram (ram.js); Eagle's fall lands in it. Numbers on his
// page (champions/otho.js sp1). Host and solo; every phone draws G.nets from the snapshot (net/othonet section).
import { G, isEnemy, isEnemyTi } from '../state.js';
import { placeOf } from './match.js';
import { hit } from './melee.js';
import { push } from './army.js';
import { fx, sound } from './util.js';

// (tests) how often each of Otho's moves happened this match
export const tally = k => { const t = G.othoN || (G.othoN = {}); t[k] = (t[k] | 0) + 1; };
const FLY = .35; // (s in the air before it lands)
export const netsOf = ti => (G.nets || []).filter(n => n.ti === ti);
// thrown at `at` (clamped to its range): a third replaces his oldest
export function startNet(u, at, d) {
  G.nets = G.nets || []; G.netN = G.netN || 0;
  let dx = at.x - u.x, dz = at.z - u.z; const L = Math.hypot(dx, dz);
  if (L > d.range) { dx *= d.range / L; dz *= d.range / L; }
  const mine = netsOf(u.ti); while (mine.length >= d.charges) { const old = mine.shift(); G.nets = G.nets.filter(n => n !== old); }
  const n = { id: ++G.netN, ti: u.ti, x: u.x + dx, z: u.z + dz, x0: u.x, z0: u.z, r: d.r, d, t0: G.T, armAt: G.T + FLY + d.arm, state: 'set', snapT: 0, caught: [] };
  G.nets.push(n); u.atkT = G.T; tally('net'); u.swing = .38; u.swingKind = 9; u.lastSwingT = G.T;
  sound('bow', u.x, u.z); fx('fxmsg', { k: 'fxnet', u, q: `${n.x.toFixed(1)},${n.z.toFixed(1)}` });
  return true;
}
const canCatch = (n, o) => !o.dead && !o.rest && !o.inSafe && G.teams[n.ti] && isEnemy(o, { ti: n.ti }) && !(o.eagle && o.eagle.t < o.eagle.d.crouch + o.eagle.d.air) && !(o.iframeT > 0);
const placesOf = o => (o.leader ? 1 : o.mega ? 5 : placeOf(o.kind === 'sword' && o.mounted ? 'cav' : o.kind));
// every step (host and solo): armed nets snap on who walks in; held men stay held
export function netsTick() {
  if (!G.nets || G.role === 'client') return;
  for (const o of G.units) if (o.netUntil > G.T && !o.dead) { o.vx = o.vz = 0; if (o.stun < o.netUntil - G.T) o.stun = o.netUntil - G.T; } // (held: not a step, not a blow)
  for (const n of G.nets) {
    if (n.state === 'snap') continue;
    if (G.T < n.armAt) continue;
    const inside = G.units.filter(o => canCatch(n, o) && Math.hypot(o.x - n.x, o.z - n.z) < n.r + (o.r || .5) * .5)
      .sort((a, b) => Math.hypot(a.x - n.x, a.z - n.z) - Math.hypot(b.x - n.x, b.z - n.z));
    if (!inside.length) continue;
    let left = n.d.places; const got = [];
    for (const o of inside) { const p = placesOf(o); if (p > left) continue; left -= p; got.push(o); if (left <= 0) break; }
    if (!got.length) got.push(inside[0]); // (a bigger crowd than it holds: the nearest one at least)
    snap(n, got);
  }
  G.nets = G.nets.filter(n => n.state !== 'snap' || G.T - n.snapT < n.d.hold + .6);
}
function snap(n, got) {
  n.state = 'snap'; n.snapT = G.T; n.caught = got.map(o => o.id); tally('snap');
  const owner = G.teams[n.ti] && G.teams[n.ti].leader, by = owner ? Object.assign(Object.create(owner), { x: n.x, z: n.z, y: owner.y, mounted: false, duelId: 0 }) : null;
  for (const o of got) {
    if (by) hit(by, o, 1, { fixed: n.d.dmg, sure: true, unblockable: true, unparryable: true, kb: .001 }); // (the lash first, then the x2)
    o.netUntil = G.T + n.d.hold; o.netX = n.d.taken; if (n.d.after) { o.slowUntil = o.netUntil + n.d.after[1]; o.slowK = 1 - n.d.after[0]; } /* (OTHO9: slowed after the hold) */ o.haltUntil = Math.max(o.haltUntil || 0, o.netUntil);
    o.vx = o.vz = 0; o.swing = 0; o.pending = null; o.windup = 0; o.charge = 0;
    if (o.remote) o.kick.halt = 1;
    push(o, 0, 0, n.d.hold); // (stunned the hold: no blows; a joined player's phone gets it too)
    if (o.ram) o.ram.stopNow = true; // (the Ram stops dead in it)
  }
  sound('thud', n.x, n.z); fx('fxmsg', { k: 'fxnetsnap', u: got[0], q: `${n.x.toFixed(1)},${n.z.toFixed(1)},${n.ti}` });
}
// is u held in a net now (can't move or attack)
export const netted = u => !!u && u.netUntil > G.T;
// (for computer players) an armed enemy net they can see within `see` m of (x, z)
export function netNear(u, x, z, see = 6) {
  for (const n of G.nets || []) if (n.state === 'set' && isEnemyTi(n.ti, u.ti) && Math.hypot(n.x - u.x, n.z - u.z) < see && Math.hypot(n.x - x, n.z - z) < n.r + 1.2) return n;
  return null;
}
