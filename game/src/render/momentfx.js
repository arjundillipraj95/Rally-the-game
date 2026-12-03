// FX1d (Arjun 3 Dec) the skill moments and the big moments, laid over what they already show (app/fxbus.js,
// render/castlefx.js, render/pullfx.js): a perfect ride-by flashes your screen gold and holds a beat with a sharp ring;
// a parry flashes the two duellists' screens white; a gate broken throws splinters and crashes; a castle taken raises
// its takers' colour in a column of light with CAPTURED!; your kill of a champion flashes your screen's edges gold with
// SLAIN! over him. Numbers in MOMENTFX (config/ultfx.js).
import { bus, G } from '../core/state.js';
import { TEAMS } from '../config.js';
import { MOMENTFX as M } from '../config/ultfx.js';
import { spark, dust, pow, shockwave } from './effects.js';
import { groundY } from '../core/world.js';

let fl = null;
function flash(css, edge, ms) {
  if (typeof document === 'undefined') return;
  if (!fl) { fl = document.createElement('div'); fl.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:31;opacity:0;transition:opacity .2s ease-out'; document.body.appendChild(fl); }
  fl.style.background = edge ? `radial-gradient(ellipse at center,transparent 55%,${css} 100%)` : css;
  fl.style.transition = 'none'; fl.style.opacity = '1'; void fl.offsetWidth; fl.style.transition = `opacity ${ms}ms ease-out`; fl.style.opacity = '0';
  momentStats.flashes++;
}
export const momentStats = { flashes: 0, splinters: 0, captured: 0, slain: 0 };
bus.on('fxmsg', d => {
  const u = d && d.u, me = G.player; if (!u) return;
  if (d.k === 'fxride' && d.q === 'perfect' && d.a === me) { flash('rgba(255,200,60,.35)', false, M.flashMs); bus.emit('hitstop', M.rideStop); bus.emit('sfx', { name: 'glint', x: u.x, z: u.z }); }
  else if (d.k === 'fxparry' && (u === me || d.a === me)) flash('rgba(255,255,255,.3)', false, M.flashMs);
  else if (d.k === 'fxgate') { const y = (u.y ?? groundY(u.x, u.z)) + 1.4; spark(u.x, y, u.z, '#8a5a2b', M.splinters); spark(u.x, y + .6, u.z, '#c49a6c', M.splinters / 2);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; dust(u.x + Math.sin(a) * 2.5, u.z + Math.cos(a) * 2.5); }
    bus.emit('sfx', { name: 'heavy', x: u.x, z: u.z }); momentStats.splinters++; }
});
const onMsg = m => {
  if (!m) return;
  if (m.k === 'holdTaken' && m.a[1] === 'castle') { const h = G.holds && G.holds[m.a[2]]; if (!h) return;
    const ci = (G.ALLY || []).findIndex(v => v === m.a[0]), col = (TEAMS[ci] && TEAMS[ci].css) || '#ffd36e', x = h.px ?? h.x, z = h.pz ?? h.z, y = groundY(x, z);
    for (let k = 0; k < 6; k++) setTimeout(() => spark(x, y + 1 + k * 1.4, z, col, 14), k * 90); // (their colour rising up the pole)
    shockwave(x, z, 9, 0xffe7a3); pow(x, y + 9, z, 'CAPTURED!', col, 3); momentStats.captured++;
  } else if (m.k === 'capDown' && m.a[1] === G.myTi) { const L = G.teams[m.a[0]] && G.teams[m.a[0]].leader;
    flash('rgba(255,195,60,.55)', true, M.edgeMs); bus.emit('sfx', { name: 'heavy', x: L ? L.x : 0, z: L ? L.z : 0 }); bus.emit('sfx', { name: 'glint', x: L ? L.x : 0, z: L ? L.z : 0 });
    if (L) pow(L.x, (L.y || 0) + 3.2, L.z, 'SLAIN!', '#ffc53a', 3); momentStats.slain++; }
};
bus.on('msg', onMsg); bus.on('msgIn', onMsg);
