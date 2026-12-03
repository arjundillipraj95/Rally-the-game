// FX1b (Arjun 3 Dec) an army ult's moment, on every phone, from its own moments ('fxtestudo' for Testudo and
// Skjaldborg, 'fxstorm' for Arrow storm, 'fxsvin' for Svinfylking): a war horn, the men's shout, the caster's camera
// pulled wide for a second, the chat bubbles cleared while it runs, and the men in it marked by a glow under each.
// Per ult: Testudo's drum beats are felt (render/testudofx.js); Arrow storm's sky darkens over its circle through the
// warning and the rain; Svinfylking's form-up rumbles (a shake near it, dust under the riders).
import { bus, G, isEnemy } from '../core/state.js';
import { champOf } from '../champions/index.js';
import { ARMYFX } from '../config/ultfx.js';
import { cam, camTarget } from './camera.js';
import { decal, place, drop, glowTex, fcOf } from './fxkit.js';
import { dust, pow } from './effects.js';
import { musicCue } from '../ui/audio.js';
import { hushBanter } from './banter.js';
import { wideCam } from './ultfx.js';

const marks = []; // { u (a man in it), d (his glow), until }
const skies = new Map(); // storm id -> decal
const rumbles = []; // { x, z, until, riders }
const near = (x, z, r) => { const T = camTarget(); return !!T && Math.hypot(x - T.x, z - T.z) < r; };
function moment(u, men, dur, x, z) {
  if (u === G.player) wideCam(ARMYFX.wide);
  if (near(x, z, ARMYFX.hearR)) { musicCue('warHorn'); bus.emit('sfx', { name: 'cheer', x, z }); hushBanter(Math.min(dur, ARMYFX.hush)); }
  const col = fcOf(u);
  for (const o of men.slice(0, ARMYFX.maxMarks)) { const d = decal(glowTex, 1.5, 1.5, { add: true, from: .5, color: col, opacity: .75 }); place(d, o.x, o.z, 0, .1); marks.push({ u: o, d, until: G.T + dur }); }
  const d = champOf(u.ti).armyUlt; if (d && d.name) pow(u.x, (u.y || 0) + 4.2, u.z, d.name.toUpperCase() + '!', col, 2);
}
bus.on('fxmsg', e => {
  const u = e && e.u; if (!u) return;
  if (e.k === 'fxtestudo') {
    const [, dur, ...ids] = String(e.q || '').split(',').map(Number), men = ids.map(id => G.units.find(o => o.id === id)).filter(Boolean);
    const d = champOf(u.ti).armyUlt || {}; moment(u, men, (dur || 3) + (d.brk ? d.brk.dur : 0), u.x, u.z);
  } else if (e.k === 'fxstorm') {
    const d = champOf(u.ti).armyUlt || {}, men = G.units.filter(o => !o.dead && o.ti === u.ti && o.kind === 'arch' && Math.hypot(o.x - e.x, o.z - e.z) <= (d.reach || 30));
    moment(u, men, (d.warn || 2) + (d.dur || 3), e.x, e.z);
  } else if (e.k === 'fxsvin') {
    const p = String(e.q).split(','), warn = +p[4], dur = +p[5], men = p.slice(6).map(Number).map(id => G.units.find(o => o.id === id)).filter(Boolean);
    moment(u, men, warn + dur, +p[1], +p[2]); rumbles.push({ x: +p[1], z: +p[2], until: G.T + warn, riders: men, next: 0 });
  }
});
// every frame (render/overlay.js)
export function drawArmy() {
  for (let i = marks.length - 1; i >= 0; i--) { const M = marks[i];
    if (G.T > M.until || M.u.dead) { drop(M.d); marks.splice(i, 1); continue; }
    place(M.d, M.u.x, M.u.z, 0, .1); M.d.material.opacity = .45 + .3 * Math.sin(G.T * 9 + M.u.id); }
  const on = new Set();
  for (const S of G.storms || []) { const t = G.T - S.T0; if (t > S.warn + S.dur) continue; on.add(S.id);
    let D = skies.get(S.id); if (!D) { D = decal(glowTex, S.r * 2.6, S.r * 2.6, { from: .5, color: 0x0b0d18, opacity: 0 }); skies.set(S.id, D); }
    place(D, S.x, S.z, 0, .17); D.material.opacity = Math.min(ARMYFX.sky, ARMYFX.sky * t / Math.max(.3, S.warn)); }
  for (const [id, D] of skies) if (!on.has(id)) { drop(D); skies.delete(id); }
  for (let i = rumbles.length - 1; i >= 0; i--) { const R = rumbles[i]; if (G.T > R.until) { rumbles.splice(i, 1); continue; }
    if (G.T >= R.next) { R.next = G.T + .25; if (near(R.x, R.z, ARMYFX.rumbleR)) cam.shake = Math.max(cam.shake || 0, ARMYFX.rumble); for (const o of R.riders) if (!o.dead && Math.random() < .6) dust(o.x, o.z); } }
}
export const armyStats = () => ({ marks: marks.length, skies: skies.size, rumbles: rumbles.length });
export const drumFelt = (x, z) => { if (near(x, z, ARMYFX.rumbleR)) cam.shake = Math.max(cam.shake || 0, ARMYFX.drum); };
