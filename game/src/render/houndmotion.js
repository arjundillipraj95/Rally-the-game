// (BOSSART) the Gatehound's body for this moment: what it is doing (its record's `st` since `t0`) played from its keys
// (config/houndmoves.js) over how it stands, breathes and walks; what trails it; its flinch from a big blow; its glow.
import { HOUND } from '../config/hound.js';
import * as M from '../config/houndmoves.js';
import { G } from '../core/state.js';
import { gait, rest } from './rig/houndrig.js';
import { playKeys } from './rig/keys.js';

const REST = rest(), ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const cl = (v, m) => Math.max(-m, Math.min(m, v));
// what this phone remembers between frames: V { side, landT, turn, face, spd, step, fl }
export const newBody = () => ({ side: 1, landT: -99, turn: 0, face: null, v: 0, acc: 0, step: 0, fl: null, hp: null });
// whom it looks at: the nearest champion about, on every phone alike
function lookAt(b, face) {
  let t = null, bd = 16; for (const s of G.teams) { const l = s && s.leader; if (!l || l.dead) continue; const d = Math.hypot(l.x - b.x, l.z - b.z); if (d < bd) { bd = d; t = l; } }
  return t ? cl(wrap(Math.atan2(t.x - b.x, t.z - b.z) - face), .9) : 0;
}
// a big blow: health lost at once, from the champion nearest in front of it (the host knows who struck)
export function feelBlow(b, u, V, face) {
  const hp = b.hp, was = V.hp; V.hp = hp; if (was == null || hp <= 0 || was - hp < M.FLINCH.dmg || (V.fl && G.T - V.fl.t < M.FLINCH.every && G.T >= V.fl.t)) return false;
  let from = u && G.T - (u.hitT ?? -9) < .1 ? u.hitAng : null; if (from == null) { let bd = 1e9; for (const s of G.teams) { const l = s && s.leader, d = l && !l.dead ? Math.hypot(l.x - b.x, l.z - b.z) : 1e9; if (d < bd) { bd = d; from = Math.atan2(l.x - b.x, l.z - b.z); } } }
  V.fl = { t: G.T, a: wrap((from ?? face) - face), k: Math.min(1.5, .8 + (was - hp) / 500) }; return true;
}
// R: its rig; t: s into this; dt; returns { P, rate, up (m), glow: [how bright, how far back] }
export function houndBody(b, R, V, t, dt, face, spd) {
  const P = rest(), T = G.T, st = b.st, still = st === 'crouch' && t > M.SWAY.to; let rate = 40, up = 0;
  if (V.face == null) V.face = face; if (dt > 0) { const w = wrap(face - V.face) / dt; V.turn += (cl(w, 9) - V.turn) * Math.min(1, dt * 14); const a = (spd - V.v) / dt; V.acc += (cl(a, 60) - V.acc) * Math.min(1, dt * 12); } V.face = face; V.v = spd;
  const calm = st === 'idle' || st === 'bite', heavy = b.rage ? 1.7 : 1, br = Math.sin(T * 2.2 * heavy);
  if (st !== 'dead' && !still) { P.y += br * .004 * heavy; P.chest[0] += br * .012 * heavy; P.neck[0] += br * .03; P.jaw[0] += .03 + br * .04 * heavy; P.tail1[1] += Math.sin(T * 1.7) * .16; P.tail2[1] += Math.sin(T * 1.7 - .9) * .24; }
  if (b.rage && st !== 'dead' && st !== 'howl' && st !== 'dazed') playKeys(P, [[0, M.RAGE]], 0, REST);
  if (st === 'idle') {
    const walk = Math.min(1, spd / 1.5), f = lookAt(b, face); P.neck[1] += f * .4; P.head[1] += f * .3;
    if (spd > .3) { const lame = b.rage ? M.LIMP : null; gait(P, R.ph, .11 * walk, .055 * walk, false); if (lame) { P[lame.hind][1] *= lame.lift; P[lame.hind][2] *= .7; } const s2 = Math.sin(R.ph * Math.PI * 4), s1 = Math.sin(R.ph * Math.PI * 2);
      P.y += s2 * .009 * walk - (lame ? Math.max(0, s1) * lame.dip * walk : 0); P.pitch += Math.cos(R.ph * Math.PI * 4) * .018 * walk; P.roll += s1 * .03 * walk; P.chest[1] += s1 * .07 * walk; P.neck[0] += .14 * walk + s2 * .05 * walk; P.head[0] += .06 * walk - s2 * .04 * walk; P.tail1[1] -= s1 * .12 * walk; }
    else if (Math.abs(V.turn) > .25) { V.step += dt * 1.9; for (const [g, o] of [['frontL', 0], ['backR', .25], ['frontR', .5], ['backL', .75]]) { const q = ((V.step + o) % 1) * Math.PI * 2, k = Math.min(1, Math.abs(V.turn) / 1.5); P[g][1] += Math.max(0, Math.sin(q)) * .045 * k; P[g][0] += Math.cos(q) * .03 * k; } } // (it turns by stepping round)
    const s = T - V.landT; if (s >= 0 && s < 2.3) { V.stare = Math.max(0, Math.min(V.stare ?? 1, 1 - (s > .3 ? (walk + (V.turn > .6 ? .5 : 0)) * .9 : 0))); playKeys(P, M.STARE, s, REST, V.stare); } else V.stare = 1; // (someone near: it skips the look)
  }
  if (st === 'bite') playKeys(P, M.BITE(V.side), t, REST);
  if (st === 'crouch') { playKeys(P, M.CROUCH, t, REST); const S = M.SWAY; if (t > S.from && t < S.to) { const k = (t - S.from) / (S.to - S.from), q = Math.sin(k * S.n * Math.PI * 2) * Math.sin(Math.PI * k) ** .5; P.roll += q * S.roll; P.tail1[1] += q * S.tail; P.tail2[1] += q * S.tail; P.backL[1] += Math.max(0, q) * .025; P.backR[1] += Math.max(0, -q) * .025; } }
  if (st === 'leap' || st === 'enter') { const D = st === 'leap' ? HOUND.pounce.fly : HOUND.enter, k = Math.min(1, t / D); up = 4 * k * (1 - k) * HOUND.pounce.h; playKeys(P, st === 'leap' ? M.LEAP : M.ENTER, t, REST); }
  if (st === 'land') playKeys(P, M.LAND, t, REST);
  if (st === 'howl') { playKeys(P, M.HOWL, t, REST); const q = ss(.55, .7, t) * (1 - ss(1.2, 1.35, t)); P.neck[2] += Math.sin(t * 21) * .025 * q; P.jaw[0] += Math.sin(t * 34) * .03 * q; P.chest[0] += Math.sin(t * 9) * .035 * q; }
  if (st === 'scrape') playKeys(P, M.SCRAPE, t, REST);
  if (st === 'charge') { const a = R.ph * Math.PI * 2, go = ss(0, .18, t); gait(P, R.ph, .21, .085, true); playKeys(P, [[0, M.RUN]], 0, REST); P.y += Math.sin(a) * .04 * go; P.pitch += Math.sin(a + 1.2) * .15 * go - .1 * (1 - go); P.neck[0] -= Math.sin(a + 1.2) * .16 * go; P.chest[0] += Math.sin(a + .4) * .06; P.z += .06 * (1 - go); P.tail1[0] += Math.sin(a) * .2; }
  if (st === 'dazed') { playKeys(P, M.DAZED, t, REST); const w = M.WOBBLE, k = ss(w.from, w.from + .4, t) * (1 - ss(w.to - .3, w.to, t)), q = M.SHAKE, h = ss(q.from, q.from + .08, t) * (1 - ss(q.to - .1, q.to, t)), a = Math.sin(t * w.spd), z = Math.sin(t * q.spd); P.neck[1] += a * w.neck * k + z * q.neck * h; P.head[2] += Math.sin(t * w.spd + .7) * w.head * k + z * q.head * h; P.roll += Math.sin(t * w.spd - .5) * w.roll * k; }
  if (st === 'dead') playKeys(P, M.DEAD, t, REST);
  if (st !== 'dead') { for (const n in M.THROW.turn) { P[n][1] += cl(V.turn * M.THROW.turn[n], .7); P[n][0] += cl(V.acc * M.THROW.stop[n] * (n[0] === 't' ? -1 : 1), .3); } if (st === 'charge' || spd > 1) P.roll += cl(-V.turn * .03, .12); }
  const f = V.fl, fk = f ? (T - f.t) / M.FLINCH.t : 9; if (fk >= 0 && fk < 1 && st !== 'dead') { const q = (fk < .25 ? ss(0, .25, fk) : 1 - ss(.25, 1, fk)) * f.k, s = Math.sin(f.a), c = Math.cos(f.a); P.neck[1] -= s * M.FLINCH.neck * q; P.chest[1] -= s * M.FLINCH.chest * q; P.neck[0] -= Math.max(0, c) * M.FLINCH.back * q; P.head[2] += s * .2 * q; P.z -= c * .018 * q; }
  if (t < .12 && calm) rate = 16 + 200 * t; // (into a quiet move from wherever the last one left it)
  return { P, rate, up, glow: glowOf(b, V, t) };
}
function glowOf(b, V, t) {
  const L = M.GLOW, T = G.T, st = b.st, base = b.rage ? L.rage : L.calm, s = T - V.landT; let [k, far] = base; if (b.rage && st !== 'dead') k += Math.sin(T * 5) * .2;
  if (st === 'idle' && !b.rage && s >= 0 && s < 2.6) { const q = ss(.4, 1.1, s) * (1 - ss(2, 2.6, s)); k += (L.stare[0] - k) * q; } if (st === 'enter') k = L.stare[0];
  if (st === 'crouch' || st === 'leap') { const q = st === 'leap' ? 1 : ss(0, .9, t); if (b.rage) k += .8 * q; else { k += (L.crouch[0] - k) * q; far += (L.crouch[1] - far) * q; } }
  if (st === 'howl') { const q = ss(.3, .62, t); far = .1 + .95 * ss(.32, .95, t); k = .3 + (L.howl - .3) * q - (L.howl - L.rage[0]) * ss(.8, 1.6, t); }
  if (st === 'charge') { k = L.run[0]; far = 1; } if (st === 'dazed') k = L.run[0] * (1 - ss(0, .12, t)) + L.out[0] + (L.rage[0] - L.out[0]) * ss(HOUND.daze.t - .45, HOUND.daze.t, t);
  if (st === 'dead') { const q = ss(.5, 2.1, t); far = (b.rage ? 1 : L.calm[1]) * (1 - q); k = 1.4 * (1 - ss(2, 2.7, t)); }
  return [k, far];
}
