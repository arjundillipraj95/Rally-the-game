// (DRAGON1) the arrivals' own page, ?arrivals on the test site: the summit at 8:00 with nobody fighting, a button for each
// god, near or far, full speed or slow, and a drag to look round. It goes when the dragon comes into the battle itself.
import { G } from '../core/state.js';
import { CROWN2, TEAMS } from '../config.js';
import { DRAGON } from '../config/dragon.js';
import { groundY } from '../core/world.js';
import { initAudio } from '../ui/audio.js';
import { cam, introCam } from '../render/camera.js';
import { arrival, startArrival, tickArrival } from '../render/arrive.js';
import { loadDragon, ss } from '../render/dragon.js';
import { S } from './state.js';
import { soloStart } from './home.js';

const V = { az: .62, far: false, slow: false, y: 6, c: 1, drag: null, wait: 0 };
const NAMES = [[1, 'Ash'], [0, 'Marina'], [2, 'Onyx'], [3, 'Skye']];
export const wantArrivals = () => new URLSearchParams(location.search).has('arrivals');
function place(c) { const t = arrival() ? arrival().t : 0, B = DRAGON.arrive, near = !V.far, tall = innerWidth < innerHeight; // where a player would stand at the arena's edge, or down the road
  const up = c === 1 ? (near ? 15 : 24) * ss(.5, 1.6, t) * (1 - ss(2.1, B.breaks, t)) : (near ? 3 : 4) * ss(1, 2.4, t) * (1 - ss(B.breaks, B.reveal + .4, t)); V.y = (near ? 4.6 : 7) + up;
  const d = (near ? 25 : 74) * (tall ? 1.35 : 1), h = near ? 6.5 : 15; introCam.on = camera => { const x = Math.sin(V.az) * d, z = Math.cos(V.az) * d, y = groundY(0, 0); camera.position.set(x, Math.max(y + h, groundY(x, z) + 3), z); if (cam.shake > 0) { camera.position.x += (Math.random() - .5) * cam.shake * .5; camera.position.y += (Math.random() - .5) * cam.shake * .5; } camera.lookAt(0, y + V.y, 0); }; }
function play(c) { V.c = c; V.wait = 0; startArrival(c, .25); document.querySelectorAll('#arrBar [data-c]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.c === c))); }
function begin(draw) {
  initAudio(); S.noIntro = true; G.mode = 'crown'; soloStart({ map: null }); document.body.classList.add('arrivals'); G.T = CROWN2.night; G.tutorial = null;
  const me = G.player; G.units = [me]; Object.assign(me, { x: Math.sin(.95) * 13, z: Math.cos(.95) * 13, face: .95 + Math.PI, vx: 0, vz: 0, mounted: false }); me.y = groundY(me.x, me.z); // (one champion, for size)
  const bar = document.createElement('div'); bar.id = 'arrBar'; bar.innerHTML = NAMES.map(([c, n]) => `<button data-c="${c}" style="--c:${TEAMS[c].css}">${n}</button>`).join('') + '<button data-v="far">Far</button><button data-v="slow">Slow</button>'; document.body.appendChild(bar);
  bar.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.c) play(+b.dataset.c); else { V[b.dataset.v] = !V[b.dataset.v]; b.setAttribute('aria-pressed', String(V[b.dataset.v])); if (b.dataset.v === 'slow') play(V.c); } });
  const gl = document.getElementById('gl').parentElement || document.body; addEventListener('pointerdown', e => { if (!e.target.closest('#arrBar')) V.drag = [e.clientX, V.az]; }); addEventListener('pointermove', e => { if (V.drag) V.az = V.drag[1] - (e.clientX - V.drag[0]) * .006; }); addEventListener('pointerup', () => { V.drag = null; }); void gl;
  S.show = dt => { const k = V.slow ? .3 : 1, A = arrival(); dt *= k; if (A) { G.T = CROWN2.night + Math.min(A.t, 9); } tickArrival(dt); place(V.c); draw(dt); if (A && A.t > 9) play(V.c); };
  loadDragon().then(() => play(1));
}
export function openArrivals(draw) {
  const o = document.createElement('div'); o.id = 'arrGate'; o.innerHTML = '<h2>The god dragon arrives</h2><button>Watch</button>'; document.body.appendChild(o);
  o.querySelector('button').addEventListener('click', () => { o.remove(); begin(draw); });
}
