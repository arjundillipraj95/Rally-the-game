// (DRAGON1) the god dragon in the battle, on every phone from its record (core/sim/dragon.js `b.st` since `b.t0`): its arrival
// (render/arrive.js, kept to the battle's clock), then its moves. Simple movements for now: their motion sheets come with
// BOSSART. The marks on the floor are the rules' own shapes and times.
import * as THREE from 'three';
import { DRAGON } from '../config/dragon.js';
import { G, bus, isEnemyTi } from '../core/state.js';
import { groundY } from '../core/world.js';
import { dragonOf, dragonTi } from '../core/sim.js';
import { sfx } from '../ui/audio.js';
import { TINT } from './scene.js';
import { arrival, endArrival, startArrival, tickArrival } from './arrive.js';
import { clearKit, dustRing, kit, ringOut, tickKit } from './arrive/kit.js';
import { rnd } from './arrive/bits.js';
import { dragonReady, drawDragon, hideDragon, loadDragon, rise, ss, still, wings } from './dragon.js';
import { mark, noMark } from './dragonmarks.js';
import { breathe, clearSig, drawSig } from './dragonsig.js';

const D = DRAGON, mouth = new THREE.Vector3(); let seen = null, act = 0, lastFace = 0, step = 0;
const near = d => { const p = G.player; return p && Math.hypot(p.x, p.z) < d; };
function began(b) {
  const s = (n, ...a) => sfx[n] && sfx[n](0, 0, ...a);
  if (b.st === 'bite') s('dragonBite'); if (b.st === 'tail') s('dragonTail'); if (b.st === 'breath') s('dragonBreath', b.c); if (b.st === 'sign') { s('dragonWings'); s('dragonRoar'); } if (b.st === 'sig') s('dragonSig', b.c); if (b.st === 'dead') { s('dragonDie'); bus.emit('shake', near(60) ? .5 : 0); }
}
function pose(b, t, dt) {
  const T = G.T, P = still(T), st = b.st; let rate = 9; const spin = Math.atan2(Math.sin(b.face - lastFace), Math.cos(b.face - lastFace)) / Math.max(.001, dt); lastFace = b.face;
  if (Math.abs(spin) > .15 && st !== 'dead') { step += dt * 1.5; for (const [g, o] of [['frontL', 0], ['backR', .25], ['frontR', .5], ['backL', .75]]) { const q = ((step + o) % 1) * Math.PI * 2, k = Math.min(1, Math.abs(spin)); P[g][1] = Math.max(0, Math.sin(q)) * .03 * k; P[g][0] = Math.cos(q) * .02 * k; } P.tail2[1] -= spin * .16; P.tail3[1] -= spin * .2; } // (it turns by stepping round, the tail after it)
  const f = b.foeSeen; if (f && st === 'idle') { const a = Math.max(-.6, Math.min(.6, Math.atan2(Math.sin(f - b.face), Math.cos(f - b.face)))); P.neck1[1] += a * .35; P.neck2[1] += a * .35; P.head[1] += a * .3; }
  if (st === 'bite') { const w = D.bite.wind, k = ss(0, w * .72, t), s = ss(w * .76, w, t), back = ss(w + .1, w + D.bite.hold, t); const n = s * (1 - back); P.neck1[0] = -.38 * k * (1 - s) + 1.05 * n; P.neck2[0] = -.45 * k * (1 - s) + .75 * n; P.head[0] = .3 * k * (1 - s) - .75 * n; P.jaw[0] = -.42 + .5 * k * (1 - s) - .05 * n; P.chest[0] = .22 * n; P.y = -.05 * n; P.z = .03 * n - .015 * k * (1 - s); wings(P, .15 * k, .2, .3); rate = s > 0 ? 30 : 12; }
  if (st === 'tail') { const w = D.tail.warn, sd = Math.floor(b.t0 * 10) % 2 ? 1 : -1, k = ss(0, w * .85, t), s = ss(w * .85, w + .22, t), out = ss(w + .25, w + D.tail.hold, t), a = sd * (k * (1 - s) * .55 - s * .62) * (1 - out); for (const [n, m] of [['tail1', 1], ['tail2', 1.05], ['tail3', 1.1], ['tail4', 1.1]]) { P[n][1] = a * m; } P.tail1[0] = .12 * k * (1 - s); P.body && 0; P.neck1[1] = -a * .5; P.roll = a * .05; wings(P, .1, .15, .25, a * .15); rate = s > 0 && s < 1 ? 30 : 12; }
  if (st === 'breath') { const w = D.breath.warn, k = ss(0, w * .8, t), s = ss(w * .86, w, t), out = ss(w + D.breath.t - .15, w + D.breath.t + .2, t), n = s * (1 - out); P.pitch = -.13 * k * (1 - s) + .03 * n; P.neck1[0] = -.45 * k * (1 - s) + .55 * n; P.neck2[0] = -.35 * k * (1 - s) + .5 * n; P.head[0] = .35 * k * (1 - s) - .35 * n; P.jaw[0] = -.45 + .55 * n; P.neck1[1] = Math.sin(t * 7) * .12 * n; wings(P, .3 * k * (1 - out), .05, .28 * (1 - k)); rate = s > 0 ? 24 : 9; }
  if (st === 'sign' || st === 'sig') { const w = D.sign.warn, k = st === 'sign' ? ss(0, .55, t) : 1, rel = st === 'sig' ? ss(0, .16, t) : 0, long = b.c === 3 ? D.storm.t : b.c === 0 ? 2.2 : .4, out = st === 'sig' ? ss(long, long + .5, t) : 0, fl = b.c === 3 && st === 'sig' && t < D.storm.t ? Math.sin(t * 8) * .3 : 0;
    const u = k * (1 - rel), h = rel * (1 - out); wings(P, .62 * u + (b.c === 2 ? -.15 : .3) * h + fl + Math.sin(T * 24) * .02 * u, -.2 * k, .02); P.pitch = -.2 * u + .08 * h; P.neck1[0] = -.4 * u + .3 * h; P.neck2[0] = -.3 * u + .2 * h; P.head[0] = .25 * u - .2 * h; P.jaw[0] = -.42 + .5 * Math.max(u, h); P.head[2] = Math.sin(T * 30) * .03 * u; P.frontL[1] = P.frontR[1] = .07 * u; P.y = .01 * u - .04 * h; rate = rel > 0 ? 28 : 9; void w; }
  if (st === 'dead') { const k = ss(.1, 1.15, t), q = ss(0, .3, t) * (1 - ss(.3, .7, t)); P.y = -.115 * k; P.roll = .1 * k; P.neck1[0] = -.4 * q + 1.05 * k; P.neck2[0] = -.3 * q + .85 * k; P.neck1[1] = .35 * k; P.head[0] = -.7 * k; P.jaw[0] = -.42 + .4 * q + .1 * k; wings(P, .4 * q - .42 * k, .1, .28 * (1 - k)); for (const n of ['tail1', 'tail2', 'tail3', 'tail4']) P[n][1] = .16 * k; P.tail1[0] = -.1 * k; rate = 9; }
  return [P, rate];
}
function floor(b, t) {
  const ar = G.layout.arena.r, foe = isEnemyTi(G.myTi, dragonTi(b.c)), K = foe ? 1 : .3, S = D.sign.warn, st = b.st;
  if (st === 'tail' && t < D.tail.warn + .1) return mark('wedge', { a: b.aa + Math.PI, half: D.tail.arc, r0: 2, r1: D.tail.r }, ar, t / D.tail.warn, K);
  if (st === 'breath') return mark('wedge', { a: b.aa, half: D.breath.half, r0: 1.5, r1: D.r + D.breath.len }, ar, t / D.breath.warn, K * (t > D.breath.warn ? .6 : 1));
  if (st === 'sign') { const q = b.c === 3 ? t / (S + D.storm.t) : t / S; if (b.c === 1) return mark('circles', { pts: b.marks, r1: D.ember.r }, ar, q, K); if (b.c === 0) return mark('gaps', { a: b.sa, n: D.tide.gaps, half: D.tide.half, r0: D.r, r1: ar }, ar, q, K); if (b.c === 2) return mark('lines', { a: b.sa, n: D.fault.n, half: D.fault.half, r0: 1, r1: ar }, ar, q, K); return mark('disc', { r0: 0, r1: D.storm.r }, ar, q, K); }
  if (st === 'sig' && b.c === 0) return mark('gaps', { a: b.sa, n: D.tide.gaps, half: D.tide.half, r0: Math.min(ar - .5, D.tide.from + D.tide.spd * t), r1: ar }, ar, 1, K * .8);
  if (st === 'sig' && b.c === 3 && t < D.storm.t) return mark('disc', { r0: 0, r1: D.storm.r }, ar, (S + t) / (S + D.storm.t), K);
  if (b.c === 1 && b.sigT > 0 && G.T - b.sigT < D.ember.burn) return mark('circles', { pts: b.marks, r1: D.ember.r }, ar, 1, K * .55);
  noMark();
}
export function drawGodDragon(dt) {
  if (!G.c2) { if (seen) clear(); return; } const b = dragonOf(); if (G.T > 420) loadDragon().catch(() => {}); if (!b) { if (seen) clear(); return; }
  if (b !== seen) { clear(); seen = b; act = -1; lastFace = b.face; startArrival(b.c, b.face); }
  const T = G.T, t = Math.max(0, T - b.t0), born = b.st === 'arrive' ? b.t0 : seen.bornT ?? T - 99; if (b.st === 'arrive') seen.bornT = b.t0;
  const key = b.st + Math.round(b.t0 * 4), fresh = act !== key; if (fresh) { if (act !== -1) began(b); act = key; }
  const A = arrival(); if (A && T - born > 9) { endArrival(true); TINT.sky = DRAGON.looks[b.c].sky; TINT.sun = DRAGON.looks[b.c].sun; }
  if (b.st === 'arrive') { noMark(); if (A) { A.t = Math.max(0, T - born - dt); tickArrival(dt); } return; }
  if (arrival()) { arrival().t = Math.max(0, T - born - dt); tickArrival(dt, true); } else { TINT.k = DRAGON.tint.stay * (b.st === 'dead' ? 1 - ss(1, 5, t) : 1); TINT.flash = 0; tickKit(dt); }
  floor(b, t); drawSig(b, t, dt, fresh); if (b.st === 'dead' && t > 6.5) { hideDragon(); return; }
  if (!dragonReady()) return; const u = b.units[0]; b.foeSeen = b.foe && !b.foe.dead ? Math.atan2(b.foe.x, b.foe.z) : null; void u;
  const [P, rate] = pose(b, t, dt), hot = b.st === 'breath' ? ss(.1, D.breath.warn, t) * (1 - ss(D.breath.warn + .6, D.breath.warn + 1, t)) : b.st === 'sign' ? ss(.1, 1, t) : b.st === 'sig' ? 1 - ss(0, .8, t) : 0;
  const gone = b.st === 'dead' ? ss(1.7, 3.6, t) : 0, hi = gone > 0 ? 9 * (1 - gone) - .6 : 999; // (it goes back to its element, from the horns down)
  const R = drawDragon({ c: b.c, x: 0, z: 0, face: b.face, show: { on: gone < 1, hi, edge: gone > 0 ? 1.2 : 0, glow: .8 + 1.6 * hot + (T - (b.hitT ?? -9) < .07 ? .8 : 0), stone: b.c === 2 && b.st === 'dead' ? ss(.8, 1.6, t) : 0 } }, P, rate, dt);
  if (R && R.B.jaw && b.st === 'breath' && t > D.breath.warn - .05 && t < D.breath.warn + D.breath.t) { R.B.jaw.getWorldPosition(mouth); breathe(b, dt, mouth); }
  if (gone > 0 && gone < 1) for (let i = 0; i < Math.ceil(dt * 120); i++) { const a = rnd(0, 6.283), r = rnd(0, 4.5), k = kit(), o = { x: Math.cos(a) * r, y: groundY(0, 0) + Math.max(.3, hi + rnd(-.8, .3)), z: Math.sin(a) * r, life: rnd(.7, 1.4) }; if (b.c === 1) k.fire.add({ ...o, vy: rnd(2, 6), s0: rnd(.5, 1.4), s1: .1, c: 0xff7a24, a: .9 }); else k.smoke.add({ ...o, vy: b.c === 3 ? rnd(2, 6) : rnd(-2, 1), g: b.c === 3 ? 0 : 9, swirl: b.c === 3 ? [40, 0] : null, s0: rnd(.5, 1.3), s1: b.c === 3 ? 3 : .5, c: [0x8ad8f8, 0, 0x8a8068, 0xfff2cc][b.c], a: .8, rough: b.c === 0 ? 0 : 1 }); }
  if (fresh && b.st === 'dead') { ringOut(DRAGON.looks[b.c].glow, G.layout.arena.r, 1, 1); setTimeout(() => dustRing(26, 5, 12, 0xb8ab90, 3.6, 1.6, 2.5), 900); }
}
function clear() { seen = null; endArrival(); clearSig(); noMark(); clearKit(); hideDragon(); TINT.k = TINT.flash = 0; }
if (import.meta.env.DEV) window.__dragon = { clear, rise };
