// (HROLF1) what A Round for the Table shows, on every phone, from the fxround moment: an amber ring on the ground as
// far as it reaches, SKÅL! over him, foam-gold sparks off everyone it heals, and a cheer; while the heals run a warm
// glow under each of them. Thunder Drop shows through eaglefx.js (its circle and THUD!), Last Round through ragefx.js
// (amber). drawHrolf() runs every frame (overlay.js).
import { bus, G } from '../core/state.js';
import { decal, place, drop, ringTex, glowTex } from './fxkit.js';
import { spark, pow, shockwave } from './effects.js';

const rings = []; // { m, t0, u }
const warm = new Map(); // unit id -> { m, until }
const AMBER = 0xffb347;
bus.on('fxmsg', e => {
  if (!e || e.k !== 'fxround' || !e.u) return;
  const u = e.u, [r, dur] = String(e.q || '').split(',').map(Number), R = Number.isFinite(r) ? r : 6, T = Number.isFinite(dur) ? dur : 3;
  const m = decal(ringTex, R * 2, R * 2, { opacity: .9, color: AMBER }); place(m, u.x, u.z, 0, .12); rings.push({ m, t0: G.T, u });
  shockwave(u.x, u.z, R, AMBER); pow(u.x, (u.y || 0) + 3.4, u.z, 'SKÅL!', '#ffcf6a');
  bus.emit('sfx', { name: 'cheer', x: u.x, z: u.z });
  for (const o of G.units) {
    if (o.dead || Math.hypot(o.x - u.x, o.z - u.z) > R + (o.r || 0) || (o.ti % 4) !== (u.ti % 4)) continue;
    spark(o.x, (o.y || 0) + 1.4, o.z, '#ffd27a', o.leader ? 10 : 3);
    const w = warm.get(o.id); if (w) w.until = G.T + T; else warm.set(o.id, { m: decal(glowTex, o.leader ? 2.6 : 1.4, o.leader ? 2.6 : 1.4, { add: true, from: .5, opacity: .5, color: AMBER }), until: G.T + T, o });
  }
});
export function drawHrolf() {
  for (let i = rings.length - 1; i >= 0; i--) {
    const R = rings[i], k = (G.T - R.t0) / .9; if (k >= 1 || k < 0) { drop(R.m); rings.splice(i, 1); continue; }
    place(R.m, R.u.x, R.u.z, 0, .12); R.m.material.opacity = .9 * (1 - k); R.m.scale.setScalar(1 + .1 * k);
  }
  for (const [id, w] of warm) {
    if (w.until <= G.T || w.o.dead) { drop(w.m); warm.delete(id); continue; }
    place(w.m, w.o.x, w.o.z, 0, .1); w.m.material.opacity = .35 + .15 * Math.sin(G.T * 8);
  }
}
