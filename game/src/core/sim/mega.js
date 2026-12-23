// Battle rules: OTHO5 the Mega Autootho, Otho's army ult (design doc, Otho tab, section 4; agreed 9 Dec). From the full
// horn: `min` to `max` Autootho in the army band walk together and lock into one giant in `merge` s (it can be hit
// meanwhile); the extras stay as units. The giant is the first of them, grown: a hit of `hit` + `per` each at `rate` a
// second, sweeping a `arc` m arc in front (everyone in it, the same to soldiers and champions; soldiers staggered
// `stagger` s; nobody flies); health their summed current health x `hpX`; `spd` m/s; can't be shoved or pulled; counts as
// `places` for a net; hits gates normally. It lasts until destroyed, holding their places (u.places) until then; one at a
// time. Fabri repair it out of combat (fabri.js). Numbers on his page (armyUlt). Host and solo.
import { G, isEnemy } from '../state.js';
import { fx, sound } from './util.js';
import { tally } from './othoNet.js';

export const megaOf = ti => G.units.find(u => !u.dead && u.mega && u.ti === ti) || null;
export const autosNear = (u, r, x = u.x, z = u.z) => G.units.filter(o => !o.dead && o.auto && !o.mega && !o.merging && !(o.downT > G.T) && o.ti === u.ti && Math.hypot(o.x - x, o.z - z) < r);
export function startMega(u, at, d) {
  if (megaOf(u.ti)) return false; // (one at a time)
  const band = autosNear(u, d.r).sort((a, b) => Math.hypot(a.x - at.x, a.z - at.z) - Math.hypot(b.x - at.x, b.z - at.z)).slice(0, d.max);
  if (band.length < d.min) return false;
  const core = band[0], cx = band.reduce((s, o) => s + o.x, 0) / band.length, cz = band.reduce((s, o) => s + o.z, 0) / band.length;
  for (const o of band) { o.merging = { core, until: G.T + d.merge, x: cx, z: cz }; o.vx = o.vz = 0; o.swing = 0; o.pending = null; }
  core.megaPlan = { band, d, until: G.T + d.merge };
  fx('fxmsg', { k: 'fxmega', u, a: core, q: `${band.length},${cx.toFixed(1)},${cz.toFixed(1)}` }); sound('horn', u.x, u.z);
  return true;
}
// every step (host and solo): the band walking in, then the giant made
export function megaTick(dt) {
  if (G.role === 'client') return;
  for (const c of G.units) {
    const P = c.megaPlan; if (!P) continue;
    if (c.dead) { for (const o of P.band) o.merging = null; c.megaPlan = null; continue; } // (the core fell while merging: no giant)
    for (const o of P.band) if (!o.dead && o !== c && o.merging) { const m = o.merging, dx = m.x - o.x, dz = m.z - o.z, L = Math.hypot(dx, dz); if (L > .4) { o.x += dx / L * Math.min(L, 6 * dt); o.z += dz / L * Math.min(L, 6 * dt); o.face = Math.atan2(dx, dz); } }
    if (G.T < P.until) continue;
    const live = P.band.filter(o => !o.dead), n = live.length, d = P.d;
    if (n < d.min) { for (const o of P.band) o.merging = null; c.megaPlan = null; continue; }
    const hp = live.reduce((s, o) => s + o.hp, 0) * d.hpX;
    for (const o of live) if (o !== c) { o.merging = null; o.dead = true; o.deadT = 99; o.mergedInto = c.id; } // (into the giant: not a death)
    G.units = G.units.filter(o => !o.mergedInto);
    Object.assign(c, { mega: n, places: n, merging: null, megaPlan: null, max: hp, hp, dmg: d.hit + d.per * n, gap: 1 / d.rate, spd: d.spd, r: .55 * megaScale(n), reach: d.arc - .55 * megaScale(n) * .5, block: 0, megaD: d });
    tally('mega'); fx('fxmsg', { k: 'fxmegaon', u: c, q: String(n) }); sound('heavy', c.x, c.z); fx('netFlush');
  }
}
export const megaScale = n => 1.6 + n * .14; // (3: about 2x a man; 10: about 3x)
// a giant's blow sweeps the arc in front: everyone else in it takes the same, soldiers staggered (from melee.js hit)
export function megaSweep(a, b, hit) {
  const d = a.megaD; if (!d) return;
  for (const o of G.units) {
    if (o === b || o.dead || o.rest || !isEnemy(o, a)) continue;
    const dx = o.x - a.x, dz = o.z - a.z, L = Math.hypot(dx, dz); if (L > d.arc + (o.r || 0) + a.r) continue;
    const ang = Math.atan2(dx, dz) - a.face; if (Math.abs(Math.atan2(Math.sin(ang), Math.cos(ang))) > Math.PI / 3) continue;
    hit(a, o, 1, { fixed: a.dmg, kb: .25, megaSwept: true });
    if (!o.leader) o.stun = Math.max(o.stun || 0, d.stagger);
  }
}
