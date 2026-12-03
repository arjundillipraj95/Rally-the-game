// (RAGE1) Berserkergang, as it shows. Everyone: an ember-red glow on the ground round her (and her wolf), embers rising
// off her, BERSERK! and a roar when it starts. Her own phone only: the screen's edges go deep red and lose their colour
// (the middle stays sharp and coloured), pulsing with a heartbeat; in its last second it flickers and fades.
// No blur, no full dim (Arjun 28 Nov: readable fights, cheap on any phone). drawRage() runs every frame (overlay.js).
import { bus, G } from '../core/state.js';
import { onRageMsg, raging } from '../core/sim/rage.js';
import { decal, place, drop, glowTex } from './fxkit.js';
import { spark, pow } from './effects.js';
import { sfx } from '../ui/audio.js';
import '../ui/wolfsfx.js';

const glows = new Map(); // unit id -> decal
const amber = u => !!(u && u.rage && u.rage.d && u.rage.d.amber); // (HROLF1: Hrolf's Last Round, amber, not red)
bus.on('fxmsg', e => {
  if (!e || e.k !== 'fxrage' || !e.u) return;
  onRageMsg(e);
  const u = e.u, A = amber(u); pow(u.x, (u.y || 0) + 3.4, u.z, A ? 'LAST ROUND!' : 'BERSERK!', A ? '#ffb347' : '#ff4a2a'); sfx.rageRoar(u.x, u.z); if (u.mounted && !A) sfx.howl(u.x, u.z);
  spark(u.x, (u.y || 0) + 1.4, u.z, A ? '#ffb347' : '#ff6a3a', 16);
});
// her screen: two layers over the game (red edges; grey edges blended as 'saturation' to drain their colour)
let red = null, grey = null;
function layers() {
  if (red) return;
  const base = 'position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity .2s;';
  red = document.createElement('div'); red.id = 'rageRed';
  red.style.cssText = base + 'background:radial-gradient(ellipse at center,rgba(120,0,0,0) 42%,rgba(150,10,0,.35) 70%,rgba(110,0,0,.75) 100%);';
  grey = document.createElement('div'); grey.id = 'rageGrey';
  grey.style.cssText = base + 'mix-blend-mode:saturation;background:radial-gradient(ellipse at center,rgba(128,128,128,0) 45%,rgba(128,128,128,.85) 95%);';
  const cv = document.querySelector('canvas'); if (cv && cv.parentNode) cv.after(grey, red); else document.body.prepend(grey, red); // (over the game, under the buttons)
}
export function drawRage() {
  const t = performance.now() / 1000;
  for (const u of G.units) {
    let m = glows.get(u.id);
    if (!raging(u) || !u.leader) { if (m) { drop(m); glows.delete(u.id); } continue; }
    if (!m) { const R = amber(u) ? 4.6 : 3.4; m = decal(glowTex, R, R, { add: true, from: .5, opacity: .8, color: amber(u) ? 0xffa020 : 0xff3a10 }); glows.set(u.id, m); }
    const k = 1 + .08 * Math.sin(t * 12); m.scale.set(u.mounted ? k * 1.4 : k, 1, u.mounted ? k * 1.4 : k); m.material.opacity = .55 + .25 * Math.sin(t * 12);
    place(m, u.x, u.z, 0, .1);
    if (Math.random() < .25) spark(u.x + (Math.random() - .5), (u.y || 0) + (u.mounted ? 2 : 1) + Math.random(), u.z + (Math.random() - .5), Math.random() < .5 ? '#ff7a2a' : '#ffb04a', 1);
  }
  for (const [id, m] of glows) if (!G.units.some(u => u.id === id)) { drop(m); glows.delete(id); }
  const me = G.player, on = raging(me) && !amber(me) && G.state === 'play'; // (ULTFX1: Last Round's amber glows on Hrolf, never on your screen)
  if (!on && !red) return; layers();
  if (!on) { red.style.opacity = grey.style.opacity = '0'; return; }
  { const A = amber(me) ? 'a' : 'r'; if (red.dataset.c !== A) { red.dataset.c = A; red.style.background = A === 'a' ? 'radial-gradient(ellipse at center,rgba(140,80,0,0) 42%,rgba(190,110,10,.32) 70%,rgba(150,85,0,.7) 100%)' : 'radial-gradient(ellipse at center,rgba(120,0,0,0) 42%,rgba(150,10,0,.35) 70%,rgba(110,0,0,.75) 100%)'; } }
  const left = me.rage.until - G.T, beat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * 2)), 6); // (two beats a second)
  let o = .75 + .25 * beat; if (left < 1) o *= (Math.sin(t * 40) > 0 ? 1 : .35) * left; // (its last second: flicker and fade)
  red.style.opacity = o.toFixed(2); grey.style.opacity = Math.min(1, left).toFixed(2);
  if (beat > .9) sfx.rageBeat();
}
export const rageScreen = () => (red ? +red.style.opacity : 0); // (tests)
