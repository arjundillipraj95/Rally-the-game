// FX1c (Arjun 3 Dec) the specials' finishing touches, on every phone, laid over each move's own effects (Thunder Drop's
// cracks and the Ram's held beat are HIT4's now, bodyhit.js): Riposte's slam flashes and holds a beat; a
// Hunted man carries a red mark over his head and, on his own screen, faint red edges; Piercing shot thunks through
// each body it passes; A Round for the Table puts a "+" over every ally it heals. drawSpecial() runs every frame.
import { bus, G, isEnemy } from '../core/state.js';
import { decal, drop, ringTex } from './fxkit.js';
import { floatText, shockwave } from './effects.js';
import { huntedBy } from '../core/sim/hunted.js';
import { SPECFX } from '../config/ultfx.js';

const me = () => G.player;
const involved = (...us) => us.some(o => o && o === G.player);
bus.on('fxmsg', e => {
  const u = e && e.u; if (!u) return;
  if (e.k === 'fxramhit') { /* (HIT4: held in bodyhit.js) */ }
  else if (e.k === 'fxrebound') { shockwave(u.x, u.z, 3, 0xfff1c2); if (involved(u, e.a)) bus.emit('hitstop', SPECFX.ripStop); }
  else if (e.k === 'fxpierce') { const n = Math.max(1, (String(e.q || '').split(',')[4] || '').split(':').filter(Boolean).length); for (let i = 0; i < Math.min(n, 5); i++) setTimeout(() => bus.emit('sfx', { name: 'thud', x: u.x, z: u.z }), 60 + i * 70); }
  else if (e.k === 'fxround') { const r = +String(e.q || '').split(',')[0] || 8;
    for (const o of G.units) if (!o.dead && !isEnemy(o, u) && Math.hypot(o.x - u.x, o.z - u.z) <= r) floatText(o.x, (o.y || 0) + 2.6, o.z, '+', '#7dff9a'); }
});
// the Hunted's own red edges (a DOM layer) and the mark over a hunted man's head
let edge = null; const heads = new Map();
export const specStats = () => ({ heads: heads.size, edge: edge ? +edge.style.opacity : 0 });
export function drawSpecial() {
  const on = new Set();
  for (const o of G.units) { if (o.dead || !o.leader || !o.hunted || o.hunted.until <= G.T) continue; on.add(o.id);
    let M = heads.get(o.id); if (!M) { M = decal(ringTex, 1.1, 1.1, { add: true, from: .5, color: 0xff2a2a }); heads.set(o.id, M); }
    M.position.set(o.x, (o.y || 0) + SPECFX.headY, o.z); M.rotation.set(-Math.PI / 2, 0, 0); M.material.opacity = .6 + .4 * Math.sin(G.T * 10); M.visible = true; }
  for (const [id, M] of heads) if (!on.has(id)) { drop(M); heads.delete(id); }
  if (typeof document === 'undefined') return;
  const p = me(), hunted = !!(p && !p.dead && p.hunted && p.hunted.until > G.T);
  if (!edge) { edge = document.createElement('div'); edge.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:30;opacity:0;transition:opacity .25s;background:radial-gradient(ellipse at center,transparent 58%,rgba(200,20,20,.55) 100%)'; document.body.appendChild(edge); }
  edge.style.opacity = hunted ? String(.55 + .25 * Math.sin(G.T * 6)) : '0';
}
