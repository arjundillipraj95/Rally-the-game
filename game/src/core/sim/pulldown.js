// PULL1 the pull down (agreed 18 Nov), made the side grab by RIDER1 (Arjun 3 Dec): any champion on foot can drag a
// passing enemy rider out of the saddle, but only from the rider's side (never from in front, where he'd ride you down,
// or behind). As one comes by, a ring closes on him and on your Attack button (render/pullfx.js); LET GO of Attack as it
// goes gold: he's pulled off, the mount bolts, he takes a blow and is down a moment. Let go off the beat and your held
// blow lands as usual. A slow rider (trotting, turning, fighting) gives a fair window; at a gallop, or a Raider, only the
// beat. A rider can tackle another: ride alongside him and let a held Attack go: both go down, the tackler up first.
// Computer captains catch it now and then. Numbers in PULL (config.js).
import { PULL, RALLY } from '../../config.js';
import { G, isEnemy } from '../state.js';
import { champOf } from '../../champions/index.js';
import { dismount, gainRally } from './army.js';
import { hit } from './melee.js';
import { fx, sound } from './util.js';

// the nearest enemy rider passing him: s from now to the beat (<0: past it) and how close he comes
export function pullTiming(p, look = PULL.good) {
  let best = null;
  for (const o of G.units) {
    if (o.dead || !o.mounted || !o.leader || !isEnemy(p, o)) continue;
    const rx = o.x - p.x, rz = o.z - p.z; if (rx * rx + rz * rz > 400) continue;
    const vx = o.vx || 0, vz = o.vz || 0, v2 = vx * vx + vz * vz; if (v2 < PULL.spd * PULL.spd) continue;
    const t = -(rx * vx + rz * vz) / v2, near = Math.hypot(rx + vx * t, rz + vz * t);
    if (near > PULL.reach + (o.r || .9) || near < PULL.side || t - PULL.lead < -look || t - PULL.lead > Math.max(look, PULL.show)) continue; // (RIDER1: from his side only)
    if (!best || Math.abs(t) < Math.abs(best.t)) best = { o, t: t - PULL.lead, near }; // (t: from the beat)
  }
  return best;
}
// (RIDER1) a fair window ('good' counts): a slow rider who isn't a Raider; at a gallop, or a Raider, only the beat
export const fairGrab = o => champOf(o.ti).cls !== 'raider' && Math.hypot(o.vx || 0, o.vz || 0) < PULL.gallop;
// 'perfect', 'good' or '' for Attack let go now (a joined phone's press arrives late: a little slack)
export function pullQuality(p, T) {
  if (!T) return ''; const s = p.remote ? PULL.remote : 0, a = Math.abs(T.t);
  return a <= PULL.perfect + s ? 'perfect' : a <= PULL.good + s ? 'good' : '';
}
// Attack pressed on foot: true when it pulled a rider down (instead of the swing)
export function tryPull(p) {
  if (!p || p.mounted || p.dead) return false;
  const T = pullTiming(p), q = pullQuality(p, T); if (!q) return false;
  const o = T.o; if (q === 'good' && !fairGrab(o)) return false;
  p.face = Math.atan2(o.x - p.x, o.z - p.z); p.swing = .38; p.swingKind = 0; p.cd = PULL.cd; p.lastSwingT = G.T;
  dismount(o, 'off'); o.vx *= .2; o.vz *= .2;
  hit(p, o, PULL.mult, { stun: PULL.stun, kb: .05, unparryable: true, unblockable: true });
  gainRally(p, RALLY.unhorse); fx('fxmsg', { k: 'fxpull', u: o, a: p, q }); sound('heavy', o.x, o.z); if (o.remote || p.remote) fx('netFlush');
  return true;
}
// a computer captain on foot: tries once a pass, catches it `ai` of the time (by difficulty)
export function aiPull(u) {
  const T = pullTiming(u); if (!T || Math.abs(T.t) > PULL.perfect || u.cd > 0 || u.stun > 0) return false;
  if (u.pullTry === T.o.id + ':' + Math.round(G.T)) return false; u.pullTry = T.o.id + ':' + Math.round(G.T);
  return Math.random() < PULL.ai[G.diff | 0] && tryPull(u);
}

// ---------- RIDER1 the tackle ----------
// the enemy rider riding alongside him now, or null
export function tackleTarget(p) {
  if (!p || !p.mounted) return null;
  const v = Math.hypot(p.vx || 0, p.vz || 0); if (v < PULL.spd) return null;
  let best = null, bd = PULL.tR;
  for (const o of G.units) {
    if (o.dead || !o.mounted || !o.leader || !isEnemy(p, o)) continue;
    const d = Math.hypot(o.x - p.x, o.z - p.z); if (d > bd) continue;
    const w = Math.hypot(o.vx || 0, o.vz || 0); if (w < PULL.spd || Math.abs(w - v) > PULL.tDv) continue;
    if (((o.vx || 0) * p.vx + (o.vz || 0) * p.vz) / (v * w) < PULL.tCos) continue; // (the same way)
    best = o; bd = d;
  }
  return best;
}
// a held Attack let go on a mount beside an enemy rider: he leaps across and both go down
export function tryTackle(p) {
  const o = tackleTarget(p); if (!o) return false;
  const ang = Math.atan2(o.x - p.x, o.z - p.z);
  dismount(p, 'off'); dismount(o, 'off'); p.vx *= .3; p.vz *= .3; o.vx *= .3; o.vz *= .3;
  p.x += (o.x - p.x) * .5; p.z += (o.z - p.z) * .5; p.face = ang;
  hit(p, o, PULL.tMult, { stun: PULL.tStun, kb: .05, unparryable: true, unblockable: true });
  p.stun = Math.max(p.stun || 0, PULL.tStun - PULL.tFirst); p.cd = PULL.cd;
  gainRally(p, RALLY.unhorse); fx('fxmsg', { k: 'fxtackle', u: o, a: p }); sound('heavy', o.x, o.z); if (o.remote || p.remote) fx('netFlush');
  return true;
}
