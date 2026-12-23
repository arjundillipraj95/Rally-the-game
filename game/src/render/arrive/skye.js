// (DRAGON1) Skye, air: a whirlwind grows in the middle and pulls everything loose into it, a dark shape circling inside; it
// draws tight and goes quiet; the wings open and the wind bursts out.
import { quality } from '../quality.js';
import { rnd } from './bits.js';
import { G0, breakIce, dustRing, kit, ringOut, tube } from './kit.js';
import { ss } from '../dragon.js';

let out = null, mid = null, core = null;
const build = () => { out = tube({ c1: 0xd8c48c, c2: 0xfff8e2, spin: 11, rise: 2.4, thin: .5, order: 6 }); mid = tube({ c1: 0xb8a678, c2: 0xfff2cc, spin: 17, rise: 4, thin: .44, order: 5 }); core = tube({ c1: 0x8f8468, c2: 0xe8dcb8, spin: 24, rise: 6, thin: .38, order: 4 }); };
export const skye = {
  warm() { if (!out) build(); return [out, mid, core]; },
  begin() { if (!out) build(); },
  tick(A, t, dt) {
    const B = A.B, k = kit(), y0 = G0(), g = ss(B.gather * .4, B.breaks - .2, t), tight = ss(B.breaks - .1, B.reveal - .08, t), burst = Math.max(0, t - B.reveal - .28) / .5;
    A.at('ice', B.gather + .7, breakIce);
    if (burst < 1) { const h = 2 + 31 * Math.pow(g, 1.3), sq = 1 - .5 * tight, wide = 1 + burst * 3.2, a = Math.min(1, g * 2.4) * (1 - burst) * (1 - .25 * tight); out.set((2 + 5.5 * g) * sq * wide, (4 + 14 * g) * sq * wide, h, a * .8, 2 * g * (1 - tight)); mid.set((1.6 + 4.2 * g) * sq * wide, (3 + 10 * g) * sq * wide, h * .96, a * .7, 1.8 * g * (1 - tight)); core.set((1 + 2 * g) * sq * wide, (1.8 + 5 * g) * sq * wide, h * .9, a * .6, 1.6 * g * (1 - tight)); }
    else { out.set(1, 1, 1, 0); mid.set(1, 1, 1, 0); core.set(1, 1, 1, 0); }
    if (quality.level === 'low') mid.visible = false; // (a weak phone draws two layers of wind, not three)
    // dust, grass and rags of cloud, drawn in along the ground and up
    if (t < B.breaks) for (let i = 0; i < Math.ceil(dt * 130 * g); i++) { const a = rnd(0, 6.283), low = Math.random() < .6, r = low ? rnd(9, 24) : rnd(7, 13), q = Math.random(); k.smoke.add({ x: Math.cos(a) * r, y: y0 + (low ? rnd(.3, 2.5) : rnd(6, 24)), z: Math.sin(a) * r, vy: low ? rnd(.6, 3) : 1, swirl: [95, low ? 11 : 1], life: rnd(.8, 1.5), s0: q < .3 ? .4 : 1.2, s1: q < .3 ? .4 : 3.4, c: q < .3 ? 0x8fa05a : 0xe6d8ae, a: q < .3 ? .9 : .32, rough: q < .3 ? 0 : 1, long: q < .3 ? 2 : 1, spin: 3 }); }
    A.at('burst', B.reveal + .28, () => { ringOut(0xfff2c0, 30, .6, 1.4); dustRing(40, 4, 34, 0xeadfb8, 4, 1.4, 3); for (let i = 0; i < 40; i++) { const a = rnd(0, 6.283), v = rnd(18, 34); k.smoke.add({ x: Math.cos(a) * 3, y: y0 + rnd(1, 10), z: Math.sin(a) * 3, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: rnd(-1, 4), drag: 1.8, life: rnd(.6, 1.1), s0: 1.6, s1: 5.5, c: 0xfff6dc, a: .5, rough: 1 }); } });
    // the shape inside: it comes down the wind in circles, then stands in the middle, still dark, until the wings open
    if (t > B.gather + .35) { const q = ss(B.gather + .35, B.breaks + .1, t), a = 7.5 * (1 - q) * (1.2 - q * .2), r = 3.4 * (1 - q); A.show = { on: true, solid: .28 + .72 * ss(.72, 1, q), dark: 1 - ss(B.reveal + .26, B.reveal + .7, t), glow: .8 + 1.1 * ss(B.reveal + .3, B.reveal + .6, t) * (1 - ss(B.reveal + 1, B.reveal + 2.4, t)), x: Math.cos(a) * r, z: Math.sin(a) * r, y: 15 * Math.pow(1 - q, 1.2), turn: -a * 1 }; A.fly = 1 - q; }
  },
  end() { if (out) out.visible = mid.visible = core.visible = false; },
};
