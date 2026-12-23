// ARMY3 and JOIN1 on every phone (cards ARMY3, JOIN1; the motion sheets are there): Titus's archers bending their bows to
// the sky and loosing as one, soldiers ducking where it lands, an Autootho broken and getting back up, and the ring and the
// shout when men join their champion's fight. From the rules' moments (fxdrill, fxdrillgo, fxduck, fxautofall, fxjoin).
// drawArmy3 runs every frame (overlay.js). Looks only: the times are set on the units as u.drillT, u.duckT, u.fallT.
import { bus, G } from '../core/state.js';
import { groundY } from '../core/world.js';
import { JOIN } from '../config/join.js';
import { decal, place, drop, ringTex, glowTex, fcOf } from './fxkit.js';
import { spark, dust } from './effects.js';
import { camTarget } from './camera.js';
import { say } from './banter.js';
import { sfx as SFX } from '../ui/audio.js';
import '../ui/army3sfx.js';

export const army3Stats = { drill: 0, loose: 0, duck: 0, falls: 0, joins: 0 }; // (tests)
const sfx = (name, x, z, ...a) => SFX[name] && SFX[name](x, z, ...a);
const ids = q => String(q || '').split('.').map(Number), byId = id => G.units.find(u => u.id === id);
const seen = (x, z, r = 45) => { const T = camTarget(); return !!T && Math.hypot(x - T.x, z - T.z) < r; };
const rings = [], falls = []; // { m, x, z | u, t0, life, from, to } ; { u, t0, lie, up, lit }

bus.on('fxmsg', e => {
  if (!e || !e.u) return; const u = e.u, k = e.k;
  if (k === 'fxdrill') { const [hold, ...l] = ids(e.q); army3Stats.drill++; for (const id of l) { const m = byId(id); if (m) m.drillT = G.T + hold / 100 + .25; } if (seen(u.x, u.z)) sfx('drillDraw', u.x, u.z); }
  else if (k === 'fxdrillgo') { const [x, z, fly, r] = String(e.q || '').split(',').map(Number); if (!isFinite(x)) return; army3Stats.loose++;
    if (seen(u.x, u.z)) { sfx('drillLoose', u.x, u.z); if (Math.random() < .5) say(u, 'archers'); } if (!seen(x, z)) return;
    const wait = Math.max(0, fly - .5); setTimeout(() => { if (G.state === 'play') sfx('drillFall', x, z, .5); }, wait * 1000);
    ring({ x, z, color: fcOf(u), t0: G.T + fly - .08, life: .55, from: r * .55, to: r, op: .75 }); }
  else if (k === 'fxduck') { const [sec, ...l] = ids(e.q); army3Stats.duck += l.length; for (const id of l) { const m = byId(id); if (!m || m.dead) continue; m.duckT = G.T + sec / 100; m.duckN = sec / 100; if (!m.posefx || !m.posefx.hit) m.posefx = { name: 'duck', t: G.T }; } }
  else if (k === 'fxautofall') { const [lie, up] = String(e.q || '').split(',').map(Number); army3Stats.falls++; u.fallT = G.T; u.fallL = lie || 1; u.fallU = up || .9; u.act = { name: 'knockdown', t: G.T, down: lie || 1 }; falls.push({ u, t0: G.T, lie: lie || 1, up: up || .9, lit: 0 });
    if (seen(u.x, u.z)) { const y = groundY(u.x, u.z); spark(u.x, y + 1.3, u.z, '#8a6038', 10); spark(u.x, y + .4, u.z, '#cdbb9a', 6); dust(u.x, u.z); sfx('oakBreak', u.x, u.z); } }
  else if (k === 'fxjoin') { const l = ids(e.q).map(byId).filter(Boolean), t = e.a; army3Stats.joins++; if (!seen(u.x, u.z, 40)) return;
    for (const m of l) dust(m.x, m.z); sfx('joinShout', l[0] ? l[0].x : u.x, l[0] ? l[0].z : u.z); if (l.length && u === G.player && Math.random() < .6) say(l[0], 'join');
    if (t && (u === G.player || t === G.player)) ring({ u: t, color: fcOf(u), t0: G.T, life: JOIN.ring.sec, from: JOIN.ring.from, to: JOIN.ring.to, op: .95 }); }
});
function ring(o) { if (rings.length > 11) drop(rings.shift().m); o.m = decal(o.tex || ringTex, 2, 2, { add: !!o.add, from: .5, color: o.color, opacity: 0 }); rings.push(o); }

export function drawArmy3() {
  for (let i = rings.length - 1; i >= 0; i--) { const R = rings[i], t = G.T - R.t0; if (t > R.life || t < -3 || (R.u && R.u.dead)) { drop(R.m); rings.splice(i, 1); continue; }
    if (t < 0) { R.m.material.opacity = 0; continue; } const k = t / R.life, e = 1 - (1 - k) * (1 - k), s = R.from + (R.to - R.from) * e, x = R.u ? R.u.x : R.x, z = R.u ? R.u.z : R.z;
    R.m.scale.set(s, 1, s); place(R.m, x, z, 0, .13); R.m.material.opacity = R.op * (k < .6 ? 1 : (1 - k) / .4); }
  for (let i = falls.length - 1; i >= 0; i--) { const F = falls[i], u = F.u, t = G.T - F.t0; if (u.dead || t > F.lie + F.up + .1 || t < -1) { falls.splice(i, 1); continue; }
    const y = groundY(u.x, u.z), near = seen(u.x, u.z, 32); if (!near) continue;
    if (!F.lit && t > F.lie - .35) { F.lit = 1; sfx('oakWind', u.x, u.z, F.up); }
    if (F.lit === 1 && t > F.lie - .1) { F.lit = 2; spark(u.x, y + .5, u.z, '#ffb648', 12); ring({ u, tex: glowTex, add: true, color: '#ff9a30', t0: G.T, life: .7, from: .5, to: 1.7, op: .95 }); }
    if (F.lit === 2 && t > F.lie + F.up * .55) { F.lit = 3; spark(u.x, y + 1.1, u.z, '#ffb648', 6); dust(u.x, u.z); } }
}
// a light far figure (herofar.js): how far over he is (0..1 on his back) and how low he ducks (0..1)
export function farTilt(u) { if (u.fallT == null) return 0; const t = G.T - u.fallT; if (t < 0 || t > u.fallL + u.fallU) return 0; return t < .35 ? (t / .35) ** 2 : t < u.fallL ? 1 : 1 - (t - u.fallL) / u.fallU; }
export function farDuck(u) { if (!(u.duckT > G.T)) return 0; const l = u.duckT - G.T, d = u.duckN || 1; return Math.min(1, (d - l) / .13, l / .2); }
