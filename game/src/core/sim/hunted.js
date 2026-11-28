// Battle rules: Hunted (HUNT1, Arjun 27 Nov). Sigrun's Pounce marks the champion it lands on; while he is hers she runs
// faster toward him, her basic hits slow him and keep the mark going, her blows on him land harder, her hits stay on
// him over soldiers, and the Hunt takes him sooner. Numbers: her page's `hunted` (champions/sigrun.js).
// The host decides; every phone learns the mark from the 'fxhunted' moment (net: onHuntedMsg), so a joined Sigrun's
// own phone runs at the same pace and her Hunt button lights at the same health.
import { G } from '../state.js';
import { angDiff } from '../world.js';
import { champOf } from '../../champions/index.js';
import { fx } from './util.js';

const cfg = u => (u && G.teams[u.ti] ? (champOf(u.ti) || {}).hunted : null);
// is b hunted by a, right now?
export const huntedBy = (a, b) => !!(a && b && !b.dead && b.hunted && b.hunted.by === a.id && b.hunted.until > G.T);
// the champion a is hunting, if he still is
export function preyOf(a) {
  if (!a || a.preyId == null) return null;
  const o = G.units.find(x => x.id === a.preyId);
  return huntedBy(a, o) ? o : null;
}
const tell = (u, tg, fresh) => fx('fxmsg', { k: 'fxhunted', u, a: tg, q: (fresh ? 'n' : '') + Math.max(0, tg.hunted.until - G.T).toFixed(2) }); // ('n': just marked)
// her Pounce landed on him (host): only a champion is marked
export function markHunted(u, tg) {
  const d = cfg(u); if (!d || !tg || !tg.leader || tg.dead || tg.hp <= 0) return;
  tg.hunted = { by: u.id, t0: G.T, until: G.T + d.t }; u.preyId = tg.id; tell(u, tg, true);
}
// one of her basic hits landed on him (host): the mark goes on, he is slowed (the strongest slow counts)
export function huntedBlow(u, tg, fin) {
  if (!huntedBy(u, tg)) return; const d = cfg(u), h = tg.hunted;
  h.until = Math.min(h.t0 + d.max, h.until + d.add);
  const k = 1 - (fin ? d.slowFin : d.slow);
  if (!(tg.slowUntil > G.T) || tg.slowK >= k) { tg.slowUntil = G.T + d.slowT; tg.slowK = k; }
  tell(u, tg);
}
// her blows on her prey: x(1 + dmg)
export const huntedDmg = (a, b) => (huntedBy(a, b) ? 1 + cfg(a).dmg : 1);
// her pace while she runs at him (army.js speedOf): facing within ~57° of him
export function huntedSpd(u) {
  const o = preyOf(u); if (!o) return 1;
  return Math.abs(angDiff(u.face, Math.atan2(o.x - u.x, o.z - u.z))) < 1 ? 1 + cfg(u).spd : 1;
}
// her basic hits' aim (captain.js softAim): her prey, when he's within reach, over anyone nearer
export function lockOn(p, range) {
  const o = preyOf(p); return o && Math.hypot(o.x - p.x, o.z - p.z) <= range + (o.r || 0) ? o : null;
}
// the health share below which her Hunt takes him (sigrun.js huntable)
export const huntBelow = (u, o, d) => (huntedBy(u, o) ? Math.max(d.below, cfg(u).below) : d.below);
// every phone but the host: the mark as the host told it
export function onHuntedMsg(e) {
  if (!e || e.k !== 'fxhunted' || !e.fromNet || !e.u || !e.a) return;
  const t = parseFloat(String(e.q).replace('n', '')); if (!Number.isFinite(t)) return;
  e.a.hunted = { by: e.u.id, t0: G.T, until: G.T + t }; e.u.preyId = e.a.id;
}
