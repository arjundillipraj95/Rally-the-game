// (DRAGON1) Marina, water: the draining lake turns back and wells up into a column; the column takes a dragon's shape; the
// water falls away from the head down, and the dragon is under it.
import { summit } from '../mountain.js';
import { rnd } from './bits.js';
import { G0, breakIce, dustRing, kit, ringOut, tube } from './kit.js';
import { ss } from '../dragon.js';

let col = null, inner = null; const TOP = 11.5;
const build = () => { col = tube({ c1: 0x1f78b4, c2: 0xe6fbff, spin: 9, rise: 5, thin: .42, solid: .62, order: 4 }); inner = tube({ c1: 0x0f4f86, c2: 0x7fd8f2, spin: 5, rise: 7, thin: .3, solid: .9, order: 3 }); };
const drops = (n, r, y, v, up, s = .5) => { const k = kit(), y0 = G0(); for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), q = v * rnd(.5, 1.2); k.smoke.add({ x: Math.cos(a) * r, y: y0 + y * rnd(.7, 1.1), z: Math.sin(a) * r, vx: Math.cos(a) * q, vz: Math.sin(a) * q, vy: up * rnd(.4, 1.1), g: 20, life: rnd(.7, 1.3), s0: s * rnd(.7, 1.6), s1: s * .4, c: Math.random() < .5 ? 0xdff6ff : 0x6fc4ea, a: .9, long: 1.5 }); } };
export const marina = {
  warm() { if (!col) build(); return [col, inner]; },
  begin() { if (!col) build(); },
  tick(A, t, dt) {
    const B = A.B, k = kit(), y0 = G0(), ar = A.ar;
    // the lake runs in to the middle
    const inK = ss(B.gather * .5, B.breaks, t); summit.lakeR = t < B.breaks ? ar - .25 + (5 - ar) * Math.pow(inK, 1.3) : 5 + 11 * ss(B.reveal, B.reveal + .9, t) - 16.5 * ss(B.reveal + 1.6, B.reveal + 4, t);
    A.at('ice', B.gather + .45, breakIce);
    const g = Math.min(1, Math.max(0, (t - B.gather) / (B.breaks - B.gather))), rise = Math.pow(g, 1.7), fall = ss(B.breaks, B.reveal + .1, t);
    if (t >= B.gather && fall < 1) { const h = .6 + 19 * rise * (1 - .55 * fall), sq = 1 + .25 * Math.sin(t * 9) * g; col.set(5.4 - 1.2 * g + 1.5 * fall, (2.2 + 1.7 * g) * sq + 2.5 * fall, h, Math.min(1, g * 4) * (1 - fall), .8); inner.set(4.2 - 1.1 * g, 1.9 + 1.4 * g, h * .95, Math.min(1, g * 4) * (1 - fall), .8);
      for (let i = 0; i < Math.ceil(dt * 110); i++) { const a = rnd(0, 6.283), r = rnd(4, 7); k.smoke.add({ x: Math.cos(a) * r, y: y0 + rnd(0, h), z: Math.sin(a) * r, vy: rnd(2, 7), swirl: [38, .6], life: rnd(.6, 1.2), s0: rnd(.4, 1.1), s1: .3, c: 0xd6f3ff, a: .8, long: 1.6 }); }
      if (g < .95) for (let i = 0; i < Math.ceil(dt * 60); i++) { const a = rnd(0, 6.283), r = summit.lakeR * rnd(.92, 1.02); k.smoke.add({ x: Math.cos(a) * r, y: y0 + .5, z: Math.sin(a) * r, vx: -Math.cos(a) * 9, vz: -Math.sin(a) * 9, vy: rnd(.5, 2.5), life: rnd(.4, .8), s0: 1, s1: 2.2, c: 0xe8faff, a: .55, rough: 1 }); } }
    else { col.set(1, 1, 1, 0); inner.set(1, 1, 1, 0); }
    A.at('form', B.breaks + .02, () => { ringOut(0x9fe8ff, 28, .9, 1.2); drops(70, 5, 6, 13, 13, .7); dustRing(18, 6, 15, 0xcfeeff, 3.4, 1.1, 3); });
    // a dragon of water, then the dragon itself from the horns down
    if (t >= B.breaks) { const form = ss(B.breaks, B.breaks + .35, t) * (TOP + 2), w = t - B.reveal, cut = TOP - (TOP + 1.5) * Math.pow(Math.min(1, Math.max(0, (w - .28) / .85)), 1.25); A.show = { on: w > .25, lo: w > 1.2 ? -99 : cut, edge: w < 1.3 ? .9 : 0, glow: 1.5 - .7 * ss(1, 2.2, w), water: w < 1.2 ? [-9, w > .25 ? cut : form] : null };
      if (w > .3 && w < 1.2) { for (let i = 0; i < Math.ceil(dt * 170); i++) { const f = A.face, s = rnd(-1, 1), l = rnd(-9, 4), wing = Math.abs(s) * (cut > 4 ? 8.5 : 2.5) * Math.sign(s), x = Math.cos(f) * wing + Math.sin(f) * (Math.abs(wing) > 2 ? 0 : l), z = -Math.sin(f) * wing + Math.cos(f) * (Math.abs(wing) > 2 ? 0 : l); k.smoke.add({ x, y: y0 + Math.max(.3, cut + rnd(-.6, .4)), z, vx: rnd(-1.5, 1.5), vz: rnd(-1.5, 1.5), vy: rnd(-3, 1), g: 22, life: rnd(.5, .9), s0: rnd(.5, 1.4), s1: .5, c: Math.random() < .6 ? 0xe2f8ff : 0x74c8ec, a: .9, long: 1.9, rot: rnd(-.2, .2) }); } }
      A.at('splash', B.reveal + .95, () => { ringOut(0xbff2ff, 24, .8, .9); dustRing(22, 5, 14, 0xd8f3ff, 3, 1, 3.5); });
      A.at('shake', B.reveal + 1.35, () => { const f = A.face; for (let i = 0; i < 60; i++) { const s = rnd(-9, 9); k.smoke.add({ x: Math.cos(f) * s, y: y0 + rnd(4, 9), z: -Math.sin(f) * s, vx: Math.cos(f) * s * .8 + rnd(-4, 4), vz: -Math.sin(f) * s * .8 + rnd(-4, 4), vy: rnd(1, 7), g: 18, life: rnd(.6, 1.1), s0: rnd(.3, .7), s1: .2, c: 0xe2f8ff, a: .95, long: 1.5 }); } }); }
  },
  end() { summit.lakeR = null; if (col) { col.visible = inner.visible = false; } },
};
