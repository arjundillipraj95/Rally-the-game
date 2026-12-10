// FXE1 spike (Arjun 10 Dec): does Effekseer make Titus's hits feel like Unite? Effekseer's free CC0 sample effects
// (public/efk, licences there) drawn on top of the game's own effects, only with ?efk=1 (kept on the phone; ?efk=0 off):
// his sword hits a spark burst, his shield bash a heavier hit flash, Ram of Cassius a hit, a ground ring and, into a
// wall, a bigger one. The runtime (~1.4 MB) loads only when it's on. Not for main until Arjun decides.
import { G, bus } from '../core/state.js';
import { champOf } from '../champions/index.js';
import { body } from '../core/body.js';

const KEY = 'rally.efk';
export const efkOn = (() => { try {
  const q = new URLSearchParams(location.search);
  if (q.has('efk')) { if (q.get('efk') === '1') localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); }
  return localStorage.getItem(KEY) === '1';
} catch (e) { return false; } })();

const BASE = (import.meta.env.BASE_URL || './') + 'efk/';
const FILES = { // name -> [file, scale]
  spark: ['tktk/ToonHit.efkefc', 1], heavy: ['hanmado/Effect/hit_hanmado_0409.efkefc', 1],
  ring: ['basic/Simple_Ring_Shape1.efkefc', 1], ring2: ['basic/Simple_Ring_Shape2.efkefc', 1],
};
export const efkStats = { ready: false, err: '', played: 0, loaded: 0, drawMs: 0 }; window.__efk = efkStats; // (read by the shots test) window.__efk = efkStats; // (for the shots test)
let ctx = null; const fx = {};

function start(renderer) {
  const s = document.createElement('script'); s.src = BASE + 'effekseer.min.js';
  s.onload = () => window.effekseer.initRuntime(BASE + 'effekseer.wasm', () => {
    ctx = window.effekseer.createContext();
    ctx.init(renderer.getContext(), { instanceMaxCount: 2000, squareMaxCount: 6000 });
    ctx.setRestorationOfStatesFlag(false); // (faster: three.js state is reset after the draw instead)
    for (const [k, [f, sc]] of Object.entries(FILES)) fx[k] = ctx.loadEffect(BASE + f, sc, () => { efkStats.loaded++; }, (r, p) => { efkStats.err = r + ' ' + p; });
    efkStats.ready = true;
  }, () => { efkStats.err = 'runtime failed'; });
  s.onerror = () => { efkStats.err = 'script failed'; };
  document.head.appendChild(s);
}
let started = false;
export function efkInit(renderer) { if (efkOn && !started) { started = true; start(renderer); } }

// size, height and turn per effect: tuned from the phone-size screenshots
export const EFK = { spark: { s: .8, y: 1.1 }, heavy: { s: .5, y: 1.1 }, ring: { s: .6, y: .15 }, ring2: { s: .9, y: .15 } };
export function efkPlay(name, x, y, z, s = 1, face = 0) {
  if (!ctx || !fx[name]) return null;
  const T = EFK[name] || { s: 1, y: 0 }, h = ctx.play(fx[name], x, y + T.y, z); if (!h) return null;
  const k = T.s * s; h.setScale(k, k, k); if (face) h.setRotation(0, face, 0); efkStats.played++; return h;
}

// every frame, after the scene: step and draw the effects in the game camera's view
export function efkDraw(renderer, camera, dt) {
  if (!ctx) return; const t0 = performance.now();
  ctx.update(Math.min(dt, .1) * 60);
  ctx.setProjectionMatrix(camera.projectionMatrix.elements); ctx.setCameraMatrix(camera.matrixWorldInverse.elements);
  ctx.draw(); renderer.resetState();
  efkStats.drawMs = efkStats.drawMs * .95 + (performance.now() - t0) * .05;
}

const isTitus = u => u && u.leader && champOf(u.ti).id === 'titus';
const chest = u => (u.y || 0) + 1.1 * (u.leader ? body.champ : body.soldier);
// his basic blows on anyone (the rules' word on this phone: offline and host) and, on a joined phone, his own blow at once
function blow(a, u, bash) {
  if (!efkOn || !isTitus(a) || !u || u.dead) return;
  const l = Math.hypot(u.x - a.x, u.z - a.z) || 1, x = u.x - (u.x - a.x) / l * .35, z = u.z - (u.z - a.z) / l * .35;
  if (bash) { efkPlay('heavy', x, chest(u) - 1.1, z, u.leader ? 1.2 : 1); efkPlay('ring', u.x, u.y || 0, u.z, .7); }
  else efkPlay('spark', x, chest(u) - 1.1, z, u.leader ? 1.15 : .9, Math.atan2(a.x - u.x, a.z - u.z));
}
bus.on('efkblow', d => blow(d.a, d.u, d.bash));
bus.on('predhit', d => { if (d.a === G.player) blow(d.a, d.u, d.heavy); });
// Ram of Cassius, on every phone (the ram's own fxmsg moments)
bus.on('fxmsg', e => {
  if (!efkOn || !e || !e.u) return; const u = e.u;
  if (e.k === 'fxramhit' || e.k === 'fxramwall' || e.k === 'fxramchain') {
    const wall = e.k === 'fxramwall', k = wall ? 1.6 : e.k === 'fxramchain' ? .9 : 1.25;
    efkPlay('heavy', u.x, (u.y || 0), u.z, k * 1.3); efkPlay('spark', u.x, (u.y || 0), u.z, k * 1.3);
    efkPlay('ring', u.x, u.y || 0, u.z, wall ? 1.6 : 1.2);
  } else if (e.k === 'fxramclang' || e.k === 'fxramclash') {
    const a = e.a || u; efkPlay('heavy', (u.x + a.x) / 2, (u.y || 0) + .2, (u.z + a.z) / 2, 1.3); efkPlay('ring2', (u.x + a.x) / 2, u.y || 0, (u.z + a.z) / 2, 1.2);
  }
});
