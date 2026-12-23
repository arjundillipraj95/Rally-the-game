// (DRAGON1) Onyx, earth: rocks tear loose across the arena, roll in and stack into a dragon, legs first, the head last; its
// cracks light, it shrugs, and the loose rock drops off the dragon underneath.
import * as THREE from 'three';
import { groundY } from '../../core/world.js';
import { rnd, shade } from './bits.js';
import { G0, breakIce, cracks, dustRing, kit, ringOut } from './kit.js';
import { ss } from '../dragon.js';

const N = 150, v = new THREE.Vector3(); let picks = null;
// where the rocks go: points spread over the dragon's skin (its own vertices), taken in the pose it stands in
function choose(mesh) {
  const P = mesh.geometry.attributes.position, pts = [], c = P.count; picks = []; // (farthest from those already picked: an even cover)
  const X = []; for (let i = 0; i < c; i += 5) X.push([i, P.getX(i), P.getY(i), P.getZ(i), 9]); let cur = X[0];
  for (let k = 0; k < N; k++) { picks.push(cur[0]); pts.push(cur); let best = null; for (const q of X) { const d = Math.hypot(q[1] - cur[1], q[2] - cur[2], q[3] - cur[3]); if (d < q[4]) q[4] = d; if (!best || q[4] > best[4]) best = q; } cur = best; }
}
export const onyx = {
  warm() { return [kit().rock.mesh]; },
  begin(A) { A.rocks = null; A.show = { on: false, force: true }; },
  tick(A, t, dt, R) {
    const B = A.B, k = kit(), y0 = G0();
    if (t < B.gather + .3 && Math.random() < dt * 26) { const a = rnd(0, 6.283), r = rnd(6, A.ar - 3); k.rock.add({ x: Math.cos(a) * r, y: y0 + .2, z: Math.sin(a) * r, vy: rnd(2, 4.5), vx: rnd(-1, 1), vz: rnd(-1, 1), s: [.3, .25, .3].map(q => q * rnd(.7, 1.5)), wx: 5, wz: 4, c: shade(), life: 1.1 }); }
    cracks(0x7dff6a, 24, ss(.2, B.breaks, t), .5 * ss(.3, 1.4, t) + 1.2 * ss(B.breaks, B.breaks + .15, t) - 1.5 * ss(B.reveal + .4, B.reveal + 3, t) + .1, .25, 1);
    A.at('ice', B.gather + .2, breakIce);
    if (!A.rocks && R && t > .1) { if (!picks) choose(R.mesh); R.root.updateMatrixWorld(true); R.mesh.skeleton.update(); const f = A.face, c = Math.cos(f), s = Math.sin(f);
      A.rocks = picks.map(i => { R.mesh.getVertexPosition(i, v); R.mesh.localToWorld(v); const h = v.y - y0, ahead = v.x * s + v.z * c, side = Math.abs(v.x * c - v.z * s), head = ahead > 2.4 && h > 7.2; return { x: v.x, y: v.y, z: v.z, h, side, head, ahead }; });
      const wingy = r => r.side > 3 && r.h > 3, ord = r => r.head ? 9 : wingy(r) ? 5 + r.side / 10 : r.h < 2.6 && r.ahead > -4 ? r.h / 3 : r.ahead < -4 ? 3.4 - r.ahead / 20 : 2 + r.h / 6; A.rocks.sort((p, q) => ord(p) - ord(q));
      const n = A.rocks.filter(r => !r.head).length; let hn = 0; A.rocks.forEach((r, i) => { const a = Math.atan2(r.z, r.x) + rnd(-.7, .7), d = rnd(11, A.ar - 2.5), z = r.head ? rnd(.42, .62) : wingy(r) ? rnd(.42, .72) : r.ahead < -6 ? rnd(.45, .7) : rnd(.62, 1.05);
        r.from = [Math.cos(a) * d, Math.sin(a) * d]; r.t1 = r.head ? B.breaks - .06 + hn++ * .012 : B.gather + .55 + (i / n) * (B.breaks - B.gather - .75); r.t0 = r.t1 - rnd(.75, 1.05); r.c = k.rock.add({ x: r.from[0], y: groundY(...r.from) - 1.6, z: r.from[1], s: [z, z * rnd(.7, .95), z * rnd(.9, 1.2)], c: shade(), free: false }); r.sp = rnd(5, 9); }); }
    const off = t - B.reveal - .3;
    if (A.rocks) for (const r of A.rocks) { const c = r.c; if (!c || c.free) continue; const q = Math.min(1, Math.max(0, (t - r.t0) / (r.t1 - r.t0))), g0 = groundY(...r.from);
      const pop = ss(B.gather * .3, B.gather, t + r.h * .02); // (it lifts out of the ground, rolls in, and climbs to its place)
      const e = q * q * (3 - 2 * q), climb = Math.pow(q, 3), jolt = t > B.breaks && t < B.reveal + .3 ? Math.sin(t * 60 + r.x * 9) * .05 : 0; c.x = r.from[0] + (r.x - r.from[0]) * e + jolt; c.z = r.from[1] + (r.z - r.from[1]) * e; c.y = q > 0 ? g0 + .7 + (r.y - g0 - .7) * climb + Math.sin(q * Math.PI) * 1.2 : g0 - 1.6 + 2.2 * pop; if (q < 1) { c.rz += dt * r.sp * (q > 0 ? 1 : 0); c.rx += dt * r.sp * .7 * (q > 0 ? 1 : 0); }
      if (q >= 1 && !r.hit) { r.hit = true; if (r.h < 4 || Math.random() < .4) k.smoke.add({ x: r.x, y: r.y, z: r.z, vy: 1, life: .7, s0: 1.2, s1: 3, c: 0x8a8068, a: .5, rough: 1 }); if (A.sfx && Math.random() < .3) A.sfx('rockTap', r.x, r.z); }
      if (q > 0 && q < .7 && Math.random() < dt * 5) k.smoke.add({ x: c.x, y: g0 + .5, z: c.z, vy: .8, life: .8, s0: .9, s1: 2.6, c: 0x9a8e72, a: .4, rough: 1 });
      if (off > 0 && off > (8 - r.h) * .035) { const a = Math.atan2(r.z, r.x), s = rnd(3, 9); Object.assign(c, { free: true, t: 0, life: rnd(1.6, 3), vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: rnd(1, 7), wx: rnd(-6, 6), wy: rnd(-4, 4), wz: rnd(-6, 6) }); } }
    A.at('head', B.breaks, () => { ringOut(0x9dff7a, 30, .8, 1.1); dustRing(26, 5, 18, 0x8a8068, 3.8, 1.6, 2.5); });
    A.at('shrug', B.reveal + .32, () => { dustRing(24, 4, 12, 0x8a8068, 3.6, 1.7, 4); for (let i = 0; i < 26; i++) { const a = rnd(0, 6.283), s = rnd(.25, .6); k.rock.add({ x: Math.cos(a) * 3, y: y0 + rnd(3, 8), z: Math.sin(a) * 3, vx: Math.cos(a) * rnd(4, 11), vz: Math.sin(a) * rnd(4, 11), vy: rnd(2, 8), s: [s, s, s], c: shade(), wx: 6, wz: 5, life: rnd(1.5, 2.6) }); } });
    // under the rocks the dragon is stone itself until it shrugs
    if (t > B.gather + .7) { const hi = 1 + 9 * ss(B.gather + .7, B.breaks - .2, t); A.show = { on: true, hi: t < B.breaks ? hi : 999, stone: 1 - ss(B.reveal + .3, B.reveal + 1.2, t), glow: t < B.breaks ? 0 : 2.4 - 1.8 * ss(B.reveal + .6, B.reveal + 2, t), edge: 0 }; }
  },
  end(A) { if (A) A.rocks = null; },
};
