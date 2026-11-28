// Battle rules: Riposte (RIPOSTE1, Arjun 27 Nov). What Titus's Shield of Cassius stops, it gives back: every blow,
// arrow or special it blocks is stored (scutum.stored); when he drops it (tapped again, or its time is up) he slams it
// forward through its front arc: one of his blows plus a share of what it stored, capped; each enemy hit is pushed a
// step and staggered. Stored nothing: a light shove. Numbers: his page's sp2.riposte (champions/titus.js).
// The host decides; every phone sees it from the 'fxriposte' moment (render/scutumfx.js).
import { G, isEnemy } from '../state.js';
import { angDiff } from '../world.js';
import { champDmg } from '../../champions/stats.js';
import { LEVELS } from '../../config.js';
import { hit } from './melee.js';
import { push } from './army.js';
import { fx, sound } from './util.js';

// a blocked blow's harm, kept for the slam (any holder; S: the shield's holder)
export function store(S, amt) {
  if (!(S && S.scutum && amt > 0 && Number.isFinite(amt))) return;
  S.scutum.stored = (S.scutum.stored || 0) + amt;
  const R = S.scutum.d.riposte; if (!R) return;
  S.scutumFill = Math.min(1, S.scutum.stored / (R.share * (R.cap - 1) * champDmg(S.ti))); // (the button's fill: full at the cap)
  if (S.human) fx('fxmsg', { k: 'fxstore', u: S, q: S.scutumFill.toFixed(2) }); // (his phone fills his button)
}
// how much the slam would do to a champion now (the button's fill shows stored / (cap - 1) blows)
export function slamDmg(u, R, stored) { const b = champDmg(u.ti); return Math.min(R.cap * b, b + R.share * (stored || 0)); }
export function riposte(u, S) {
  const R = S && S.d && S.d.riposte; if (!R || u.dead || u.duelId || G.role === 'client') return false;
  const stored = S.stored || 0, full = stored > 0, f = u.face, dmg = slamDmg(u, R, stored);
  let n = 0;
  for (const o of G.units) {
    if (o.dead || o.rest || !isEnemy(u, o) || o.duelId) continue;
    const dx = o.x - u.x, dz = o.z - u.z, dd = Math.hypot(dx, dz) || 1;
    if (dd > R.r + (o.r || 0) || Math.abs(angDiff(f, Math.atan2(dx, dz))) > R.arc / 2) continue;
    if (full) hit(u, o, 1, { fixed: o.leader ? dmg : dmg * LEVELS.mult.soldier, kb: .001, shown: true, unblockable: true });
    if (!o.dead) { const k = (full ? R.push : R.shove) * 6; push(o, dx / dd * k, dz / dd * k, full ? R.stun : .1); }
    n++;
  }
  S.stored = 0; u.scutumFill = 0;
  fx('fxmsg', { k: 'fxriposte', u, q: `${full ? 1 : 0},${f.toFixed(2)},${n}` }); sound(full ? 'heavy' : 'thud', u.x, u.z);
  return true;
}
