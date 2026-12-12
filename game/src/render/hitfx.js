// HIT2 (Arjun 11 Dec, after the MazeBreaker clip) + HIT3 (12 Dec, every champion): a champion's blow lands as a few bold shapes, not dots:
// a white star glint where it lands, a glowing crescent across a sword hit, a ring on the ground under a bash,
// flames bursting out on the Ram, a blue ring when it's blocked. Camera-facing sprites and flat rings, additive,
// from a small pool (nothing is made per hit). They tick with the game's dt, so they hold through the hit stop.
import * as THREE from 'three';
import { scene, camera } from './scene.js';
import { groundY } from '../core/world.js';
import { FEEL } from '../config.js';
import { champOf } from '../champions/index.js';
import { G } from '../core/state.js'; // (HIT3: the striker's champion, mounted, raging)
import { quality } from './quality.js';

function tex(w, h, paint) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// a sharp four-point star: two long thin spikes across, two shorter ones, a hot white core
const glintTex = tex(256, 256, g => {
  const c = 128; g.translate(c, c);
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, 70); glow.addColorStop(0, 'rgba(255,255,255,1)'); glow.addColorStop(.25, 'rgba(255,250,225,.75)'); glow.addColorStop(1, 'rgba(255,220,150,0)');
  g.fillStyle = glow; g.beginPath(); g.arc(0, 0, 70, 0, Math.PI * 2); g.fill();
  const spike = (a, L, w) => { g.save(); g.rotate(a); const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, -w); g.lineTo(L, 0); g.lineTo(0, w); g.closePath(); g.fill(); g.restore(); };
  for (let i = 0; i < 4; i++) spike(i * Math.PI / 2, i % 2 ? 92 : 124, 9);
  for (let i = 0; i < 4; i++) spike(Math.PI / 4 + i * Math.PI / 2, 46, 5);
});
// a crescent bulging to +x: white-hot on its outer edge, orange behind, thin and fading at both tips
const crescentTex = tex(256, 256, g => {
  g.filter = 'blur(1.5px)';
  const band = g.createRadialGradient(100, 128, 60, 100, 128, 118);
  band.addColorStop(0, 'rgba(255,120,20,0)'); band.addColorStop(.55, 'rgba(255,140,30,.55)'); band.addColorStop(.85, 'rgba(255,215,140,.95)'); band.addColorStop(.96, 'rgba(255,255,255,1)'); band.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = band; g.beginPath(); g.arc(100, 128, 118, -1.45, 1.45); g.arc(66, 128, 98, 1.3, -1.3, true); g.closePath(); g.fill();
  g.filter = 'none'; g.globalCompositeOperation = 'destination-in'; // (the tips taper away)
  const tip = g.createLinearGradient(0, 0, 0, 256); tip.addColorStop(0, 'rgba(0,0,0,0)'); tip.addColorStop(.3, 'rgba(0,0,0,1)'); tip.addColorStop(.7, 'rgba(0,0,0,1)'); tip.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = tip; g.fillRect(0, 0, 256, 256);
});
// a painted flame burst: soft curling tongues of flame (orange, then yellow inside) round a white-hot core; fixed shapes, so every phone draws the same
const burstTex = tex(256, 256, g => {
  const c = 128; let s = 11; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const tongues = (n, R, w, col, blur) => { g.filter = `blur(${blur}px)`; g.fillStyle = col;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + r() * .4, L = R * (.55 + r() * .45), bend = (r() - .5) * .9, W = w * (.7 + r() * .5);
      const tx = c + Math.cos(a + bend * .5) * L, ty = c + Math.sin(a + bend * .5) * L, mx = c + Math.cos(a + bend) * L * .55, my = c + Math.sin(a + bend) * L * .55;
      g.beginPath(); g.moveTo(c + Math.cos(a - W) * L * .25, c + Math.sin(a - W) * L * .25);
      g.quadraticCurveTo(mx + Math.cos(a - Math.PI / 2) * L * .2, my + Math.sin(a - Math.PI / 2) * L * .2, tx, ty);
      g.quadraticCurveTo(mx + Math.cos(a + Math.PI / 2) * L * .2, my + Math.sin(a + Math.PI / 2) * L * .2, c + Math.cos(a + W) * L * .25, c + Math.sin(a + W) * L * .25); g.closePath(); g.fill(); } };
  const base = (R, col, blur) => { g.filter = `blur(${blur}px)`; const gr = g.createRadialGradient(c, c, 0, c, c, R); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = gr; g.beginPath(); g.arc(c, c, R, 0, Math.PI * 2); g.fill(); };
  base(90, 'rgba(255,130,40,.55)', 4);
  tongues(13, 122, .5, 'rgba(255,125,35,.7)', 3);
  tongues(11, 92, .45, 'rgba(255,185,70,.85)', 2.5);
  tongues(9, 62, .4, 'rgba(255,235,160,.95)', 2);
  g.filter = 'blur(5px)'; const core = g.createRadialGradient(c, c, 0, c, c, 44); core.addColorStop(0, 'rgba(255,255,255,1)'); core.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = core; g.beginPath(); g.arc(c, c, 44, 0, Math.PI * 2); g.fill();
});
// a thin bright ring with a soft inside (the ground ring and the blocked ring)
const ringTex = tex(256, 256, g => {
  const r = 128, gr = g.createRadialGradient(r, r, r * .45, r, r, r);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.75, 'rgba(255,255,255,.18)'); gr.addColorStop(.92, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
// HIT3: a thin streak along +x, hot at the head, fading behind (an arrow's flight; a claw's scratch)
const streakLine = (g, y, w, L, x0 = 24) => { const gr = g.createLinearGradient(x0, 0, x0 + L, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.75, 'rgba(255,240,200,.85)'); gr.addColorStop(1, 'rgba(255,255,255,1)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + L, y - w); g.quadraticCurveTo(x0 + L + w * 2, y, x0 + L, y + w); g.closePath(); g.fill(); };
const streakTex = tex(256, 64, g => { g.filter = 'blur(1.2px)'; streakLine(g, 32, 9, 200); });
// three parallel scratches, slightly fanned (the wolf's claws)
const clawsTex = tex(256, 256, g => { g.filter = 'blur(1.2px)'; for (const [y, L, t] of [[86, 180, -.05], [128, 208, 0], [170, 180, .05]]) { g.save(); g.translate(128, 128); g.rotate(t); g.translate(-128, -128); streakLine(g, y, 10, L, 128 - L / 2); g.restore(); } });
// a few wood splinters flying out along +x from a hot point (a bolt striking)
const splintersTex = tex(256, 256, g => { let s = 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; g.filter = 'blur(.8px)';
  const glow = g.createRadialGradient(96, 128, 0, 96, 128, 46); glow.addColorStop(0, 'rgba(255,255,255,.9)'); glow.addColorStop(1, 'rgba(255,230,190,0)'); g.fillStyle = glow; g.beginPath(); g.arc(96, 128, 46, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,240,215,.95)'; for (let i = 0; i < 7; i++) { const a = (r() - .5) * 1.7, L = 50 + r() * 90, d0 = 14 + r() * 20, w = 3 + r() * 3;
    g.save(); g.translate(96, 128); g.rotate(a); g.beginPath(); g.moveTo(d0, -w); g.lineTo(d0 + L, 0); g.lineTo(d0, w); g.closePath(); g.fill(); g.restore(); } });
const TEX = { glint: glintTex, crescent: crescentTex, burst: burstTex, ring: ringTex, streak: streakTex, claws: clawsTex, splinters: splintersTex };

// the pool: sprites (face the camera) and flat ground rings
const N = 28, NG = 8, live = [];
const sprites = Array.from({ length: N }, () => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
  m.visible = false; m.renderOrder = 6; scene.add(m); return { m, on: false, ground: false }; });
const ringGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const grounds = Array.from({ length: NG }, () => { const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
  m.visible = false; m.renderOrder = 2; scene.add(m); return { m, on: false, ground: true }; });
export const hitFxStats = { made: 0 };
if (import.meta.env.DEV) { window.__hitfx = hitFxStats; window.__hitfxTex = TEX; } // (tests)

// one shape: k = { tex, size: [from, to], life, rot, color, op, ease }
function put(k, x, y, z, rot = 0, flip = 1) {
  const pool = k.tex === 'groundring' ? grounds : sprites, it = pool.find(o => !o.on) || live.filter(o => o.ground === (pool === grounds)).sort((a, b) => b.t / b.k.life - a.t / a.k.life)[0];
  if (!it) return; if (!it.on) live.push(it);
  it.on = true; it.t = 0; it.k = k; it.flip = flip; it.m.visible = true; it.m.material.color.set(k.color || '#ffffff');
  if (it.ground) it.m.position.set(x, groundY(x, z) + .15, z);
  else { it.m.material.map = TEX[k.tex]; it.m.material.rotation = rot; it.m.position.set(x, y, z); }
  hitFxStats.made++; size(it, 0);
}
function size(it, f) {
  const k = it.k, [a, b] = k.size, e = 1 - Math.pow(1 - Math.min(1, f * (k.grow || 1)), 3), s = a + (b - a) * e;
  if (it.ground) it.m.scale.set(s, 1, s); else it.m.scale.set(s * it.flip, s * (k.squash || 1), 1);
  const hold = k.hold || .25; it.m.material.opacity = (k.op || 1) * (f < hold ? 1 : 1 - (f - hold) / (1 - hold));
}
export function hitFxTick(dt) {
  for (let i = live.length - 1; i >= 0; i--) { const it = live[i]; it.t += dt; const f = it.t / it.k.life;
    if (f >= 1) { it.on = false; it.m.visible = false; live.splice(i, 1); continue; } size(it, f); }
}
export function clearHitFx() { for (const it of live) { it.on = false; it.m.visible = false; } live.length = 0; }

// the blow's direction (world, ang along x = sin, z = cos) as an angle on the screen
const p0 = new THREE.Vector3(), p1 = new THREE.Vector3();
function screenAng(x, y, z, ang) {
  p0.set(x, y, z).project(camera); p1.set(x + Math.sin(ang), y, z + Math.cos(ang)).project(camera);
  return Math.atan2((p1.y - p0.y) * camera.aspect, p1.x - p0.x);
}
let swing = 1;
const RED = '#ff4a30';
// which look a blow has: his champion's block, else the shared base (blocked); Sigrun's blows from the wolf are claws
// (the third a bite). -> { K, kind } or null (not a champion, or no block for him yet: the old dots)
export function hitLook(d) {
  const H = FEEL.hitfx, c = champOf(d.by); if (!H || !c) return null;
  const L = G.teams[d.by] && G.teams[d.by].leader; let kind = d.hit;
  if (c.mount && c.mount.kind === 'wolf' && L && L.mounted && (kind === 'slash' || kind === 'bash')) kind = kind === 'bash' ? 'bite' : 'claw';
  const K = (H[c.id] && H[c.id][kind]) || H.base[kind]; return K ? { K, kind, L } : null;
}
// d: { x, y, z, hit: 'slash' | 'bash' | 'clang' | 'ram' | 'wall' | 'arrow' | 'pierce' | 'volley' | 'bolt' | 'mbolt',
// by: striker's team index, ang } -> the look drawn ({ K, kind }), or null when it isn't drawn here
export function hitFx(d) {
  const look = hitLook(d); if (!look) return null;
  const { K, L } = look, { x, y, z } = d, a = screenAng(x, y, z, d.ang || 0), lite = quality.cfg.particles < 60;
  const red = d.red ?? !!(L && L.rage && L.rage.until > G.T); // (RAGE1: Berserkergang)
  for (const name in K) {
    const k = K[name]; if (!k || typeof k !== 'object' || (k.lite === false && lite)) continue;
    const sh = red && k.red ? { ...k, color: RED } : k;
    if (k.tex === 'groundring') { put(sh, x, y, z); continue; }
    const yy = k.tex === 'burst' ? y + .2 : y;
    if (k.aim === 'swing') { swing = -swing; put(sh, x, yy, z, a, swing); }
    else if (k.aim === 'blow') put(sh, x, yy, z, a);
    else if (k.aim === 'steep') { swing = -swing; put(sh, x, yy, z, a + swing * 1.1, swing); }
    else if (k.aim === 'rand') put(sh, x, yy, z, Math.random() * Math.PI * 2);
    else if (k.aim === 'jit') put(sh, x, yy, z, Math.random() * .5 - .25);
    else put(sh, x, yy, z);
  }
  return look;
}
