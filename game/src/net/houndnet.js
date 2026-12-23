// HOUND1: the Gatehound in the host's snapshot (the last field of the mountain section): what it's doing and for how long,
// where that is aimed, whether it's in its rage, and which of its bodies live. Its place and its ghosts' come with the
// units. Every phone then draws the same hound (render/hound.js) and the same warnings on the ground.
import { G } from '../core/state.js';
import { NEUTRAL_TI } from '../core/state.js';
import { houndBreak, houndBody, houndOf, adoptBeast, HOUND_ID, HOUND_ST } from '../core/sim.js';

const r2 = v => Math.round(v * 100) / 100;
export function houndPack() {
  const b = houndOf(); if (!b) return '';
  return [HOUND_ST.indexOf(b.st), Math.round((G.T - b.t0) * 100), r2(b.ax), r2(b.az), r2(b.aa), r2(b.len || 0), b.rage ? 1 : 0, b.units.reduce((m, u, k) => m | (u && !u.dead ? 1 << k : 0), 0), Math.max(0, Math.round(b.hp))].join('_');
}
// a unit row for a beast this phone hasn't made yet (netgame.js): its record first, then its body
export function houndAdopt(u) { const b = houndOf() || houndBreak(); return adoptBeast(u, b, u.id - HOUND_ID); }
export const isBeastRow = (kind, ti) => ti === NEUTRAL_TI && (kind === 'hound' || kind === 'ghost');
export function houndUnpack(s, mk, kill) {
  if (!s) return; const f = s.split('_').map(Number), b = houndOf() || houndBreak(), st = HOUND_ST[f[0]] || 'idle', t0 = G.T - f[1] / 100;
  if (st !== b.st || Math.abs(t0 - b.t0) > .25) b.t0 = t0; // (the same moment as last time: keep its clock steady)
  if (f[8] < b.hp) b.hitT = G.T;
  Object.assign(b, { st, ax: f[2], az: f[3], aa: f[4], len: f[5], rage: !!f[6], hp: f[8] });
  for (let k = 0; k < 5; k++) { const u = b.units[k], live = (f[7] >> k) & 1; if (!live) { if (u && !u.dead) kill(u); } else if (!u || u.dead) houndBody(b, k, b.x, b.z, mk); }
  const u = b.units[0]; if (u && !u.dead) { b.x = u.x; b.z = u.z; }
}
