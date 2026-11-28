// (HUNT1) Hunted, on every phone: a crimson ring pulsing under the champion Sigrun's Pounce marked, for as long as he is
// hers, and HUNTED! over him when the mark lands. Joined phones learn the mark here (core/sim/hunted.js onHuntedMsg).
// drawHunted() runs every frame (render/overlay.js). Drawing only.
import { bus, G } from '../core/state.js';
import { onHuntedMsg } from '../core/sim/hunted.js';
import { decal, place, drop, ringTex } from './fxkit.js';
import { floatText } from './effects.js';

const rings = new Map(); // champion id -> decal
bus.on('fxmsg', e => {
  if (!e || e.k !== 'fxhunted') return;
  onHuntedMsg(e);
  if (e.a && String(e.q).startsWith('n')) floatText(e.a.x, (e.a.y || 0) + 3.4, e.a.z, 'HUNTED!', '#ff5a4a');
});
export function drawHunted() {
  const t = performance.now() / 1000;
  for (const u of G.units) {
    const on = u.leader && !u.dead && u.hunted && u.hunted.until > G.T;
    let m = rings.get(u.id);
    if (!on) { if (m) { drop(m); rings.delete(u.id); } continue; }
    if (!m) { m = decal(ringTex, 2.6, 2.6, { add: false, from: .5, opacity: .9, color: 0xff3b30 }); rings.set(u.id, m); }
    const left = u.hunted.until - G.T, k = 1 + .12 * Math.sin(t * 9);
    m.scale.set(k, 1, k); m.material.opacity = Math.min(1, left / .5) * (.65 + .3 * Math.sin(t * 9));
    place(m, u.x, u.z, 0, .16);
  }
  for (const [id, m] of rings) if (!G.units.some(u => u.id === id)) { drop(m); rings.delete(id); }
}
