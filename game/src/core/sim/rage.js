// Battle rules: Berserkergang (RAGE1, Arjun 28 Nov), Sigrun's special 2. A roar and a few seconds of rage: harder
// blows, faster feet (hers and the wolf's), faster strikes, and her basic hits slow whoever they hit; her own slows
// gone when it starts. Numbers: her page's sp2. The host decides; every phone learns it from 'fxrage' (onRageMsg), so
// a joined Sigrun's own phone runs and strikes at the same pace and her screen goes red (render/ragefx.js).
import { G } from '../state.js';
import { fx } from './util.js';
import { champOf } from '../../champions/index.js';

export const raging = u => !!(u && u.rage && u.rage.until > G.T && !u.dead);
export function startRage(u, d) {
  u.rage = { until: G.T + d.dur, d }; u.slowUntil = 0; // (her slows gone)
  fx('fxmsg', { k: 'fxrage', u, q: d.dur.toFixed(2) });
  return true;
}
export const rageDmg = a => (raging(a) ? 1 + a.rage.d.dmg : 1); // (melee.js hit)
export const rageSpd = u => (raging(u) ? 1 + u.rage.d.spd : 1); // (army.js speedOf)
export const rageRate = ti => { const L = G.teams[ti] && G.teams[ti].leader; return raging(L) ? 1 + L.rage.d.rate : 1; }; // (stats.js paceOf)
// one of her basic hits landed (host): he is slowed, unless a stronger slow is on him
export function rageBlow(u, tg) {
  if (!raging(u) || !tg || tg.dead) return; const d = u.rage.d, k = 1 - d.slow;
  if (!(tg.slowUntil > G.T) || tg.slowK >= k) { tg.slowUntil = G.T + d.slowT; tg.slowK = k; }
}
// every phone but the host: her rage as the host told it
export function onRageMsg(e) {
  if (!e || e.k !== 'fxrage' || !e.fromNet || !e.u) return;
  const P = champOf(e.u.ti) || {}, t = +e.q, d = P.ult && P.ult.rage ? P.ult : P.sp2; if (!Number.isFinite(t) || !d) return; // (HROLF1: Hrolf's rage is his ult)
  e.u.rage = { until: G.T + t, d }; if (e.u === G.player) e.u.slowUntil = 0;
}
