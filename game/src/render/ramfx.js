// C3b/C3g what Ram of Cassius shows, on every phone, from the fxram moments: a glowing path on the ground through the
// wind-up and the rush (the area shown first), dust at his feet and a streak behind him as he goes, and the impact:
// a flash, sparks and a shockwave on the champion he meets (a bigger one, with debris, "WALL SLAM!" and a shake, into
// a wall), "BRACED!" on a spear line. Joined phones also play his clip (unit.act).
// C3k the hit's weight: the one he hits skids back in a dust trail (into a wall: down, then up); rammed yourself, your
// screen shakes and its edges flash red; "CLANG!" off a shield or a testudo, "CLASH!" head-on, a second "BASH!" on a
// champion knocked into another, splinters off a gate.
import { bus, G } from '../core/state.js';
import { champOf } from '../champions/index.js';
import { body } from '../core/body.js';
import { spark, puff, trail, dust, shockwave, pow } from './effects.js';
import { pathTex, decal, place, drop, starburst, drawBursts, FC, setFc } from './fxkit.js';
import { reel } from './soldiers.js';
import { hitFx } from './hitfx.js'; // (HIT2)
import { FEEL } from '../config.js';
import { horseHit } from './heroes.js';
import { bodyHit, strikeMoment, dragMark, sideFor } from './bodyhit.js'; // (HIT4)

const skids = []; // { u, dx, dz, t0 }: a champion sliding back from the hit, kicking up dust
let edge = null; // your own screen's red edge, when you're the one rammed
function hurtEdge() {
  if (!edge) { edge = document.createElement('div'); edge.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:40;opacity:0;transition:opacity .45s ease-out;box-shadow:inset 0 0 90px 30px rgba(210,30,20,.75)'; document.body.appendChild(edge); }
  edge.style.transition = 'none'; edge.style.opacity = '1'; void edge.offsetWidth; edge.style.transition = 'opacity .45s ease-out'; edge.style.opacity = '0';
  try { navigator.vibrate && navigator.vibrate(60); } catch (e) {}
}
const near = (u, r = 12) => G.player && Math.hypot(G.player.x - u.x, G.player.z - u.z) < r;
const mine = e => (e.a && e.a === G.player) || e.u === G.player;
const live = new Map(); // unit id -> { u, x, z, a, len, t0, d, end, m, dustT }
bus.on('fxmsg', e => { if (e && e.u) setFc(e.u); // (BAL1)
  if (!e.u) return;
  if (e.k === 'fxram') {
    const [x, z, a, len] = String(e.q || '').split(',').map(Number), d = champOf(e.u.ti).sp1; if (!d || !Number.isFinite(a)) return;
    const old = live.get(e.u.id); if (old) drop(old.m);
    const m = decal(pathTex, (d.w + .35) * 2, len, { from: 0, color: FC }); place(m, x, z, a, .1);
    live.set(e.u.id, { u: e.u, x, z, a, len, t0: G.T, d, end: null, m, dustT: 0 });
    bus.emit('sfx', { name: 'ramWhoosh', x, z }); // (HIT3: the rush's whoosh)
    sideFor(e.u, x + Math.sin(a) * len * .7, z + Math.cos(a) * len * .7, len * .75, d.wind + d.dur * len / d.dist); // (HIT4: your camera to the side, if there's a champion down the path)
    if (e.fromNet && !e.u.mounted) e.u.act = { name: 'ram', t: G.T };
    spark(x + Math.sin(a) * .6, (e.u.y || 0) + 1.3 * body.champ, z + Math.cos(a) * .6, '#ffe7a3', 6); // (the scutum catches the light as he sets)
  } else if (e.k === 'fxramend') { const L = live.get(e.u.id); if (L) L.end = G.T; if (e.fromNet && e.u.act && e.u.act.name === 'ram') e.u.act = null; }
  else if (e.k === 'fxramhit' || e.k === 'fxramwall') {
    const u = e.u, wall = e.k === 'fxramwall', y = (u.y || 0) + 1.1 * body.champ;
    const A0 = e.a || u, hs = hitFx({ x: u.x, y, z: u.z, hit: wall ? 'wall' : 'ram', by: A0.ti, ang: Math.atan2(u.x - A0.x, u.z - A0.z) }), HK = hs ? hs.K : null; const [bx, bz, bl] = String(e.q || '').split(',').map(Number), ba = Number.isFinite(bx) && (bx || bz) ? Math.atan2(bx, bz) : Math.atan2(u.x - A0.x, u.z - A0.z), felt = !wall; // (HIT4: which way it drives him, how far)
    if (felt) { bodyHit(u, A0, 'ram', ba); strikeMoment(A0, [u], 'ram', u.x, u.z); if (!u.mounted && (bl || 0) > .4) dragMark(u.x, u.z, ba, bl); } else if (hs) bus.emit('sfx', { name: 'ramBoom', x: u.x, z: u.z }); // (HIT3: the boom) // (HIT2: Titus's Ram: a flame burst, a glint, a ground ring, a little dust and fewer chips)
    if (!hs) spark(u.x, y, u.z, FC, wall ? 26 : 16); else if (HK.dust) for (let i = 0; i < HK.dust; i++) dust(u.x, u.z);
    if (!hs) shockwave(u.x, u.z, wall ? 5 : 3, FC); // (HIT2 draws its own ground ring)
    { // (RAM2: the shield meets him: a gold starburst where they touch, wood and grit flying on through)
      const A = e.a || u, l = Math.hypot(u.x - A.x, u.z - A.z) || 1, dx = (u.x - A.x) / l, dz = (u.z - A.z) / l;
      if (!hs) starburst(u.x - dx * .45, y + .15, u.z - dz * .45, wall ? 4 : 3);
      for (let i = 0, nc = Math.round((wall ? 18 : 12) * (HK ? HK.chips : 1)); i < nc; i++) { const s = 3 + Math.random() * 5, side = (Math.random() - .5) * 4;
        puff({ x: u.x - dx * .4, y: y + (Math.random() - .3) * .6, z: u.z - dz * .4, vx: dx * s + dz * side, vy: 1.5 + Math.random() * 3.5, vz: dz * s - dx * side, life: .55 + Math.random() * .35, c: Math.random() < .6 ? '#6b4a2b' : '#b59a72', s: 4 + Math.random() * 4 }); }
    }
    if (wall) { if (!hs) shockwave(u.x, u.z, 3, 0xfff1c2); for (let i = 0; i < (HK ? 2 : 8); i++) dust(u.x + (Math.random() - .5) * 1.6, u.z + (Math.random() - .5) * 1.6); }
    if (!hs) pow(u.x, y + 1.2, u.z, wall ? 'WALL SLAM!' : 'BASH!', FC, wall ? 3 : 2); // (HIT2: no word over Titus's Ram, Arjun 11 Dec)
    const me = G.player, near = me && Math.hypot(me.x - u.x, me.z - u.z) < 12;
    if (near && wall) bus.emit('shake', .5); else if (near && !mine(e)) bus.emit('shake', .22);
    if (wall && mine(e)) bus.emit('hitstop', .12); // (your own ram, or rammed yourself: the world holds a beat; HIT4: not into a wall, bodyhit.js holds it)
    if (u === G.player && wall) hurtEdge();
    if (e.a && wall) reel(u, Math.atan2(e.a.x - u.x, e.a.z - u.z), wall ? 9 : 7); // (FX1: his body rocks from the side it came)
    { const hs = e.a && u.mounted && horseHit(u, Math.atan2(e.a.x - u.x, e.a.z - u.z), wall ? 1.6 : 1.3); if (hs) bus.emit('sfx', { name: hs, x: u.x, z: u.z }); } // (FX2: rammed in the saddle, his horse rears)
    if (e.a) { const l = Math.hypot(u.x - e.a.x, u.z - e.a.z) || 1; skids.push({ u, dx: (u.x - e.a.x) / l, dz: (u.z - e.a.z) / l, t0: G.T }); }
    if (wall && !u.mounted) u.act = { name: 'knockdown', t: G.T, down: (e.a && champOf(e.a.ti).sp1 && champOf(e.a.ti).sp1.wallStun) || 1 }; // (FALL1: down as long as the wall slam's stun)
  } else if (e.k === 'fxramclang' || e.k === 'fxramclash') { // off a shield or a testudo; or two rams head-on
    const u = e.u, a = e.a || u, x = (u.x + a.x) / 2, z = (u.z + a.z) / 2, y = (u.y || 0) + 1.3 * body.champ, clash = e.k === 'fxramclash';
    spark(x, y, z, clash ? FC : '#dfefff', clash ? 30 : 22); shockwave(x, z, clash ? 4.5 : 3, clash ? FC : 0xdfefff);
    pow(x, y + 1.2, z, clash ? 'CLASH!' : 'CLANG!', clash ? FC : '#dfefff', clash ? 3 : 2);
    if (near(u)) bus.emit('shake', clash ? .5 : .35);
    if (mine(e)) bus.emit('hitstop', clash ? .12 : .09);
    if (u === G.player && clash) hurtEdge();
  } else if (e.k === 'fxramchain') { const u = e.u, y = (u.y || 0) + 1.1 * body.champ;
    spark(u.x, y, u.z, FC, 14); shockwave(u.x, u.z, 2.5, FC); pow(u.x, y + 1.2, u.z, 'BASH!', FC, 2);
    if (u === G.player) { hurtEdge(); bus.emit('hitstop', .07); }
  } else if (e.k === 'fxramgate') { const u = e.u, fx = Math.sin(u.face), fz = Math.cos(u.face), x = u.x + fx * 1.4, z = u.z + fz * 1.4, y = (u.y || 0) + 1.3;
    spark(x, y, z, '#a3825a', 20); for (let i = 0; i < 6; i++) dust(x + (Math.random() - .5) * 1.4, z + (Math.random() - .5) * 1.4);
    pow(x, y + 1.4, z, 'RAM!', '#e8c88a', 2); if (near(u)) bus.emit('shake', .35); if (u === G.player) bus.emit('hitstop', .08);
  } else if (e.k === 'fxrambrace') { const u = e.u; spark(u.x + Math.sin(u.face) * 1.2, (u.y || 0) + 1.4, u.z + Math.cos(u.face) * 1.2, '#fff3b0', 14); pow(u.x, (u.y || 0) + 3, u.z, 'BRACED!', '#fff3b0', 2); }
});
// every frame (render/overlay.js): the path fades in, holds through the rush, fades out; dust and a streak while he goes
export function drawRam() {
  drawBursts();
  for (let i = skids.length - 1; i >= 0; i--) { const S = skids[i], t = G.T - S.t0; // the slide back: dust off his heels
    if (t > .35 || S.u.dead) { skids.splice(i, 1); continue; }
    if (G.T - (S.dT || 0) < .035) continue; S.dT = G.T; const sd = (S.n = (S.n || 0) + 1) % 2 ? .22 : -.22; // (HIT4: a spray of grit off each heel in turn, low, so the furrows show)
    puff({ x: S.u.x - S.dx * .35 + S.dz * sd, y: (S.u.y || 0) + .08, z: S.u.z - S.dz * .35 - S.dx * sd, vx: S.dz * sd * 9 + (Math.random() - .5), vy: 1.1 + Math.random(), vz: -S.dx * sd * 9 + (Math.random() - .5), life: .32, c: Math.random() < .5 ? '#8a7352' : '#b39a70', s: 2.4 + Math.random() * 1.6 });
  }
  if (!live.size) return;
  for (const [id, L] of live) {
    const t = G.T - L.t0, d = L.d, run = t - d.wind, out = L.end != null ? G.T - L.end : run - d.dur * L.len / d.dist;
    if (out > .3 || t < -1) { drop(L.m); live.delete(id); continue; }
    L.m.material.opacity = out > 0 ? 1 - out / .3 : Math.min(1, .35 + t * 5);
    const u = L.u; setFc(u);
    if (run > 0 && out <= 0 && !u.dead) { // the rush: dust at his feet, a golden streak at his shoulders
      const fx = Math.sin(L.a), fz = Math.cos(L.a), y = (u.y || 0);
      trail(u.x - fx * .4, y + 1.2 * body.champ, u.z - fz * .4, FC); trail(u.x - fx * .9, y + .9 * body.champ, u.z - fz * .9, '#fff1c2');
      if (G.T - L.dustT > .05) { L.dustT = G.T; puff({ x: u.x - fx * .5, y: y + .15, z: u.z - fz * .5, vx: -fx * 2 + (Math.random() - .5), vy: .8, vz: -fz * 2 + (Math.random() - .5), life: .45, c: '#cdb58a', s: 6 }); }
    }
  }
}
