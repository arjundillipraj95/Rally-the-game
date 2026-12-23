// DRAGON1: the god dragon in the host's snapshot (the mountain section's field 11): whose it is, what it's doing and for how
// long, where that's aimed, its health, its guards' classes, and where its god's own attack fell. Its body never leaves the
// middle, so it has no row among the units: every phone makes it from this and draws the same dragon and warnings.
import { G } from '../core/state.js';
import { dragonBody, dragonBreak, dragonOf, DRAGON_ST } from '../core/sim.js';

const r2 = v => Math.round(v * 100) / 100;
export function dragonPack() {
  const b = dragonOf(); if (!b) return '';
  return [b.c, DRAGON_ST.indexOf(b.st), Math.round((G.T - b.t0) * 100), r2(b.face), r2(b.ax), r2(b.az), r2(b.aa), Math.max(0, Math.round(b.hp)), b.on, b.sigN, b.sigT > 0 ? Math.round((G.T - b.sigT) * 100) : -1, r2(b.sa), ...b.marks.flat()].join('_');
}
export function dragonUnpack(s, mk) {
  if (!s) return; const f = s.split('_').map(Number); let b = dragonOf(); if (!b) { b = dragonBreak(f[0]); b.face = f[3]; }
  const st = DRAGON_ST[f[1]] || 'idle', t0 = G.T - f[2] / 100, sigT = f[10] < 0 ? -99 : G.T - f[10] / 100; if (st !== b.st || Math.abs(t0 - b.t0) > .25) b.t0 = t0; if (Math.abs(sigT - b.sigT) > .25) b.sigT = sigT; // (the same moment as last time: keep its clock steady)
  if (f[7] < b.hp) b.hitT = G.T; const m = []; for (let i = 12; i + 1 < f.length; i += 2) m.push([f[i], f[i + 1]]);
  Object.assign(b, { st, face: f[3], ax: f[4], az: f[5], aa: f[6], hp: f[7], on: f[8], sigN: f[9], sa: f[11], marks: m, notYet: st === 'arrive' });
  const u = b.units[0] || dragonBody(b, mk); u.hp = b.hp; u.face = u.tface = b.face; u.x = u.z = u.tx = u.tz = 0; if (st === 'dead' && !u.dead) { u.dead = true; u.deadT = 0; }
}
