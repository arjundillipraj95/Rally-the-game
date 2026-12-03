// LUNGE1 (Arjun 3 Dec) the wolf's ride-by: Attack held on the wolf locks on whoever is ahead (guard.js rideLock, the
// ring in ui/holdaim.js); let go and the wolf lunges onto him (following him, a low hop), bites in passing and runs
// on. Worth as every ride-by: RIDE's sword multiple x the timing x the pace; a perfect one also slows him. Numbers on
// her page (lunge). Host and solo hit; a joined phone flies its own champion's lunge ('fxlunge'), the host bites.
import { RIDE, RALLY } from '../../config.js';
import { G } from '../state.js';
import { groundY, clamp } from '../world.js';
import { fx, sound } from './util.js';
import { hit } from './melee.js';
import { gainRally } from './army.js';
import { champOf } from '../../champions/index.js';

export const lungeOf = u => champOf(u.ti).lunge || null;
// the ring's timing on the wolf: `at` m off him, +-`perfect` (gold), +-`good` (white); closer: a graze
export function lungeQuality(u, tg, ahead) {
  const L = lungeOf(u), d = Math.hypot(tg.x - u.x, tg.z - u.z), slack = u.remote ? RIDE.remote : 0;
  if (ahead > 1.4) return d < 3 ? 'graze' : 'miss';
  const err = d - (L.at + (tg.r || 0) * .5);
  return Math.abs(err) <= L.perfect + slack ? 'perfect' : Math.abs(err) <= L.good + slack ? 'good' : err > 0 ? 'miss' : 'graze';
}
export function startLunge(u, tg, q) {
  const L = lungeOf(u); u.cd = .7; u.lastSwingT = G.T;
  if (!tg || tg.dead || q === 'miss') { fx('fxmsg', { k: 'fxwolf', u, q: 'bite' }); return; } // (too far: she snaps at the air)
  u.lunge = { t: 0, x0: u.x, z0: u.z, tg, q, d: L, sf: clamp(Math.hypot(u.vx, u.vz) / 10, .4, 1.3) };
  u.face = Math.atan2(tg.x - u.x, tg.z - u.z);
  fx('fxmsg', { k: 'fxlunge', u, a: tg, q });
}
// a joined phone's own champion: the same lunge, flown here; the host bites
export function flyLunge(u, tg, q) { const L = lungeOf(u); if (!L || !tg) return; u.lunge = { t: 0, x0: u.x, z0: u.z, tg, q, d: L, own: true }; }
// each step of it: true when it moved her (the caller skips her usual movement)
export function lungeStep(u, dt) {
  const Lg = u.lunge, d = Lg.d, tg = Lg.tg; Lg.t += dt;
  const s = Math.min(1, Lg.t / d.dur), gap = (u.r || .5) + (tg.r || .5) * .8;
  if (!tg.dead) { const a = Math.atan2(tg.x - Lg.x0, tg.z - Lg.z0), far = Math.max(0, Math.hypot(tg.x - Lg.x0, tg.z - Lg.z0) - gap); Lg.x = Lg.x0 + Math.sin(a) * far; Lg.z = Lg.z0 + Math.cos(a) * far; u.face = a; }
  else if (Lg.x == null) { Lg.x = u.x; Lg.z = u.z; }
  if (!u.remote) { u.x = Lg.x0 + (Lg.x - Lg.x0) * s; u.z = Lg.z0 + (Lg.z - Lg.z0) * s; u.jy = 4 * d.h * s * (1 - s); u.y = groundY(u.x, u.z) + u.jy; u.vx = u.vz = 0; }
  if (s < 1) return !u.remote;
  u.lunge = null; u.jy = 0;
  if (!u.remote) { u.vx = Math.sin(u.face) * d.exit; u.vz = Math.cos(u.face) * d.exit; } // (she runs on: no dead stop)
  if (!Lg.own) bite(u, Lg);
  return !u.remote;
}
function bite(u, Lg) {
  if (import.meta.env.DEV) window.__lg = { hp0: Lg.tg.hp, q: Lg.q }; // (r_HOLD1)
  const tg = Lg.tg, q = Lg.q, d = Lg.d;
  if (tg.dead || Math.hypot(tg.x - u.x, tg.z - u.z) > (u.r || .5) + (tg.r || .5) + 1.6) { fx('fxmsg', { k: 'fxlungeland', u, q: 'miss' }); return; } // (he got clear)
  const mult = RIDE.sword.mult * (q === 'perfect' ? RIDE.perfectX : q === 'good' ? RIDE.goodX : RIDE.grazeX) * (.5 + .6 * (Lg.sf || 1));
  hit(u, tg, mult, { heavy: q !== 'graze', shown: true, kb: q === 'perfect' ? 1.2 : .6, stun: q === 'perfect' ? .5 : .25 });
  if (q === 'perfect' && !tg.dead && !(tg.noSlowUntil > G.T)) { tg.slowUntil = G.T + d.slowT; tg.slowK = 1 - d.slow; }
  if (q === 'perfect') { gainRally(u, RALLY.ride); if (u.isMe) { fx('hitstop', .06); fx('shake', .3); } }
  if (import.meta.env.DEV) Object.assign(window.__lg, { hp1: tg.hp, slowed: tg.slowUntil > G.T }); // (r_HOLD1)
  sound('trample', tg.x, tg.z);
  fx('fxmsg', { k: 'fxlungeland', u, a: tg, heavy: !!tg.leader, q });
}
