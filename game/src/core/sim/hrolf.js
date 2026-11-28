// Battle rules: Hrolf's (HROLF1; design doc, Hrolf tab, 28 Nov). A Round for the Table: everyone of his side round him
// heals a share over a few seconds, and he can't be slowed meanwhile. Last Round: his drunken rage, Berserkergang's
// rules (core/sim/rage.js) with his whole body bigger too: his most health up, and that much healed at once, until it
// ends. Thunder Drop is Eagle's fall's leap (core/sim/eagle.js), Skjaldborg Testudo's block standing (testudo.js).
// Numbers on his page (champions/hrolf.js). Host and solo; every phone sees them from 'fxround' and 'fxrage'.
import { G, colorOf } from '../state.js';
import { champHp } from '../../champions/stats.js';
import { fx, sound } from './util.js';
import { startRage } from './rage.js';

// his side within r m of him: his men, his side's champions, himself
export const allies = (u, r) => G.units.filter(o => !o.dead && !o.rest && o.ti != null && sameSide(o, u) && Math.hypot(o.x - u.x, o.z - u.z) < r + (o.r || 0));
const sameSide = (o, u) => o.ti === u.ti || colorOf(o.ti) === colorOf(u.ti);
export function startRound(u, d) {
  const men = allies(u, d.r); if (!men.includes(u)) men.push(u);
  for (const o of men) o.hot = { until: G.T + d.dur, per: o.max * d.share / d.dur };
  u.noSlowUntil = G.T + d.dur; u.slowUntil = 0; // (he feels nothing: his slows gone, none take hold)
  fx('fxmsg', { k: 'fxround', u, q: `${d.r},${d.dur}` }); sound('cheer', u.x, u.z);
  return true;
}
export function startLastRound(u, d) {
  endLastRound(u); const add = u.max * d.hp;
  u.lastRound = { until: G.T + d.dur, add }; u.max += add; u.hp = Math.min(u.max, u.hp + add);
  return startRage(u, d);
}
function endLastRound(u) {
  if (!u.lastRound) return; u.lastRound = null;
  u.max = champHp(u.ti); u.hp = Math.min(u.hp, u.max); // (back to his own: a level gained meanwhile counts)
}
// every step (host and solo): heals running; a Last Round that ran out, or its man down, gives back its health
export function hrolfTick(dt) {
  if (G.role === 'client') return;
  for (const u of G.units) {
    if (u.hot) { if (u.dead || u.hot.until <= G.T) u.hot = null; else u.hp = Math.min(u.max, u.hp + u.hot.per * dt); }
    if (u.lastRound && (u.dead || u.lastRound.until <= G.T)) endLastRound(u);
  }
}
