// (DRAGON1) the god dragon's arrival (motion sheet: docs/tickets/DRAGON1.md). Five seconds, the same beats for every god
// (config DRAGON.arrive); each god's own element does the gathering and the breaking (arrive/*.js), and the rising is one
// movement for all four. Everything follows A.t, so a phone that is told when it began shows the same as the others.
import { DRAGON } from '../config/dragon.js';
import { G, bus } from '../core/state.js';
import { groundY } from '../core/world.js';
import { sfx } from '../ui/audio.js';
import '../ui/dragonsfx.js';
import { TINT } from './scene.js';
import { summit } from './mountain.js';
import { camTarget } from './camera.js';
import { clearKit, cracks, tickKit } from './arrive/kit.js';
import { ash } from './arrive/ash.js'; import { marina } from './arrive/marina.js'; import { onyx } from './arrive/onyx.js'; import { skye } from './arrive/skye.js';
import { dragonReady, drawDragon, hideDragon, loadDragon, rise, ss, still, wings } from './dragon.js';

const EL = [marina, ash, onyx, skye], NAME = ['Marina', 'Ash', 'Onyx', 'Skye'];
let A = null;
export const arrival = () => A;
export function startArrival(c, face = 0) { endArrival(); loadDragon().catch(() => {}); const L = DRAGON.looks[c];
  A = { c, face, x: 0, z: 0, t: 0, B: DRAGON.arrive, ar: G.layout.arena.r, done: {}, show: { on: false }, fly: 0, el: EL[c], sfx: (n, x, z) => sfx[n] && sfx[n](x, z), at(n, T, f) { if (A.t >= T && !A.done[n]) { A.done[n] = 1; if (A.t < T + .5) f(); } } };
  summit.beam = false; TINT.sky = L.sky; TINT.sun = L.sun; EL[c].begin(A); return A; }
// (soft: in a battle, once it's all over: what's left on the ground goes, the dragon and the broken ice stay as they are)
export function endArrival(soft = false) { if (soft) { if (A) A.el.end(A); A = null; cracks(0, 1, 0, 0, 0, 0); summit.ice = summit.beam = true; summit.lakeR = summit.level = null; return; } if (A) A.el.end(A); A = null; clearKit(); hideDragon(); cracks(0, 1, 0, 0, 0, 0); summit.ice = summit.beam = true; summit.lakeR = summit.level = null; TINT.k = TINT.flash = 0; }
const shake = v => { const p = camTarget(), d = p ? Math.hypot(p.x, p.z) : 0; bus.emit('shake', v * Math.max(0, 1 - d / 75)); };
// (fight: it's here and on its feet: only what the arrival left behind goes on)
export function tickArrival(dt, fight = false) {
  if (!A) return; A.t += dt; const t = A.t, B = A.B, w = t - B.reveal, T = DRAGON.tint, P = still(G.T); let R = null;
  // light: the sky turns, holds, flashes on the break, and stays a little coloured
  TINT.k = t < B.breaks ? T.sign * ss(0, B.gather, t) + (T.top - T.sign) * ss(B.gather, B.breaks, t) : T.stay + (T.top - T.stay) * (1 - ss(B.reveal, B.end + 1, t)); TINT.flash = t < B.breaks ? 0 : Math.max(0, 1 - (t - B.breaks) / .45) ** 1.5 * (A.c === 1 ? 1 : A.c === 3 ? 0 : .6) + (A.c === 3 && w > .28 ? Math.max(0, 1 - (w - .28) / .5) : 0);
  if (A.c > 1) summit.level = 1 - ss(.3, B.breaks - .3, t); else if (A.c === 1 && t < B.breaks) summit.level = 1 - .6 * ss(0, B.breaks, t);
  if (!A.done.ice) summit.ice = true; else summit.ice = false; if (A.c === 1 && t >= B.breaks) summit.ice = false;
  // sound and the ground
  const s = 'arrive' + NAME[A.c]; A.at('snd', 0, () => sfx[s] && sfx[s]()); A.at('roar', B.reveal + .55, () => sfx.dragonRoar(0, 0)); A.at('wingsnd', B.reveal + .28, () => sfx.dragonWings(0, 0)); A.at('feet', B.reveal + 1.32, () => { sfx.dragonStep(0, 0); shake(.4); });
  A.at('break', B.breaks, () => shake(A.c === 3 ? .15 : .9)); A.at('roarshake', B.reveal + .6, () => shake(.35)); if (t < B.breaks && A.c !== 3 && t > .4 && Math.floor(t * 8) !== A.rumble) { A.rumble = Math.floor(t * 8); shake(.1 + .16 * (t / B.breaks)); }
  // the pose: held (in its rock, its water, its wind) until the reveal, then the rising
  if (A.c === 1 && w < 0) rise(P, 0, G.T); else if (w >= 0 && w < 2.2) { rise(P, A.c === 2 ? Math.max(.75, w) : A.c === 0 ? .75 + Math.max(0, w - .75) : w, G.T); if (A.c === 0) wings(P, .3 * ss(0, .3, w) * (1 - ss(1.3, 1.8, w)) + .12, -.05, .2 * ss(1.2, 1.9, w)); }
  if (A.c === 2 && w < .3) { const j = w > -.4 ? Math.sin(t * 50) * .012 : 0; P.head[2] += j; wings(P, .12, .05, .1); P.jaw[0] = -.3; }
  if (A.c === 0 && w < 0) { wings(P, .3 * ss(-.4, 0, w) + .1, 0, .3 * (1 - ss(-.4, 0, w))); P.neck1[0] -= .15; }
  if (A.c === 3 && A.fly > .02 && w < 0) { const f = Math.sin(t * 9) * .55; wings(P, .15 + f, .15, .1); P.tail1[0] += .1; const cl = Math.min(1, A.fly * 2.5); for (const [n, a] of [['tail1', .4], ['tail2', .62], ['tail3', .7], ['tail4', .7]]) P[n][1] = P[n][1] * (1 - cl) - a * cl; P.neck1[1] -= .25 * A.fly; P.neck1[0] += .3 * A.fly; P.neck2[0] += .3 * A.fly; for (const g of ['frontL', 'frontR', 'backL', 'backR']) { P[g][1] = .07 * A.fly; P[g][2] = -.07 * A.fly; } P.pitch = .12 * A.fly; }
  if (A.c === 3 && w < .28 && A.fly <= .02) { const q = 1 - A.fly / .02; curlIn(P, q * .75); }
  if (fight) { A.el.tick(A, t, dt, null); tickKit(dt); return; }
  R = dragonReady() ? drawDragon(A, P, w > 0 && w < 1.2 ? 24 : 14, dt) : null; A.el.tick(A, t, dt, R); tickKit(dt); if (t > B.end + 5 && A.c === 0) A.show.hot = 0;
}
function curlIn(P, k) { P.y -= .05 * k; P.neck1[0] += .3 * k; P.neck2[0] += .35 * k; P.jaw[0] = -.45; wings(P, -.2 * k, .15, .85 * k + .1); }
