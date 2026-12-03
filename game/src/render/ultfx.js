// ULTFX1 (FX1a, Arjun 3 Dec) the ult moment, on every phone, from the rules' 'fxult' and 'fxultoff' moments and each
// ult's own moments. Shared: a banner with the champion's story art (big on the caster's screen, small for enemies
// who can see him), a glowing ring and rising light under him through the wind-up, a rising swell, and the caster's
// own camera pushed in, then pulled wide (nobody else's camera moves). Per ult: Eagle's fall's camera rides the arc;
// Tiger's volley roars, the camera goes over her shoulder and enemies see a faint red line down her aim; The Hunt's
// mark is a red line on the hunted man's screen and its kill holds a beat with the camera in close for Sigrun; Last
// Round gulps through the wind-up, then a belch's shockwave (looks only) and a cheer. drawUlt() runs every frame.
import { bus, G, isEnemy } from '../core/state.js';
import { champOf } from '../champions/index.js';
import { ULTFX } from '../config/ultfx.js';
import { cam, ultCam, camTarget } from './camera.js';
import { decal, place, drop, ringTex, glowTex, pathTex, fcOf } from './fxkit.js';
import { spark, shockwave, pow } from './effects.js';
import { splashSrc, portraitSrc } from '../ui/portraits.js';
import { sfx, buzz } from '../ui/audio.js';
import { hurtEdge } from './feel.js';
import '../ui/ultsfx.js';

const now = () => G.T; // (game time: a hit-stop or a slow phone holds the moment with the game)
const live = new Map(); // unit id -> { u, t0, w, id, ring, glow, line, tg }
export const ultStats = { winds: 0, banners: 0, small: 0, offs: 0, kills: 0, belch: 0 }; // (tests)
const RED = 0xff3a2a;
function clear(id) { const L = live.get(id); if (!L) return; drop(L.ring); drop(L.glow); drop(L.line); live.delete(id); }

// ---------- the banner ----------
let box = null; const shown = []; // { b, until }
function banner(u, small) {
  if (typeof document === 'undefined') return;
  if (!box) { box = document.createElement('div'); box.id = 'ultBanners'; box.style.cssText = 'position:fixed;left:0;right:0;top:22%;pointer-events:none;z-index:38;display:flex;flex-direction:column;align-items:flex-start;gap:6px'; document.body.appendChild(box); }
  const C = champOf(u.ti), d = C.ult || {}, col = fcOf(u), s = small ? ULTFX.banner.small : 1, h = Math.round(92 * s), w = Math.round(330 * s);
  const b = document.createElement('div'); b.className = 'ultBanner' + (small ? ' small' : '');
  b.style.cssText = `position:relative;height:${h}px;width:${w}px;transform:translateX(-110%) skewX(-12deg);transition:transform .22s cubic-bezier(.2,.9,.3,1.2);` +
    `background:linear-gradient(90deg,rgba(10,8,6,.92) 0%,rgba(10,8,6,.78) 60%,rgba(10,8,6,0) 100%);border-left:${Math.round(8 * s)}px solid ${col};overflow:hidden;margin-left:-14px`;
  const img = document.createElement('div');
  img.style.cssText = `position:absolute;right:0;top:0;bottom:0;width:62%;background:url(${splashSrc(C.id)}) center 30%/cover,url(${portraitSrc(C.id)}) center/cover;` +
    'mask-image:linear-gradient(90deg,transparent 0%,#000 45%);-webkit-mask-image:linear-gradient(90deg,transparent 0%,#000 45%);opacity:.95';
  const t = document.createElement('div');
  t.style.cssText = `position:absolute;left:${Math.round(26 * s)}px;top:50%;transform:translateY(-50%) skewX(12deg);font-family:Bangers,Impact,sans-serif;color:#fff;text-shadow:0 2px 0 #000,0 0 12px ${col};letter-spacing:1px;line-height:1`;
  t.innerHTML = `<div style="font-size:${Math.round(13 * s)}px;opacity:.85">${C.name}</div><div style="font-size:${Math.round(30 * s)}px;color:${col}">${d.name || 'Ult'}</div>`;
  b.append(img, t); box.appendChild(b); void b.offsetWidth; b.style.transform = 'translateX(0) skewX(-12deg)';
  shown.push({ b, until: now() + ULTFX.banner.t * (small ? .8 : 1) });
  ultStats.banners++; if (small) ultStats.small++;
}
// can my camera see him (an enemy's banner)
const seen = u => { const t = camTarget(); return !!t && Math.hypot(u.x - t.x, u.z - t.z) < ULTFX.banner.seeR; };

// ---------- the caster's camera ----------
let camPlan = null; // { t0, kind, hold }: push, then wide; a volley holds over her shoulder; an eagle rides the arc
const C = ULTFX.cam;
function camTick() {
  const me = G.player; if (!camPlan || !me || me.dead) { ultCam.want = null; if (!me || me.dead) camPlan = null; return; }
  const t = now() - camPlan.t0, P = camPlan;
  if (P.close && now() < P.close) { ultCam.want = [ULTFX.hunt.close, ULTFX.hunt.closeLift, 8]; return; }
  if (P.kind === 'volley' && me.tvolley) { ultCam.want = [ULTFX.volley.shoulder, ULTFX.volley.shoulderLift, 5]; return; }
  if (P.kind === 'eagle' && me.eagle) { ultCam.want = [ULTFX.eagle.arcFollow, ULTFX.eagle.arcLift, 5]; return; }
  if (t < C.push) { ultCam.want = [C.pushZoom, C.pushLift, 9]; return; }
  if (t < P.hold + C.wide) { ultCam.want = [C.wideZoom, C.wideLift, 4]; return; }
  ultCam.want = null; if (t > P.hold + C.wide + .1 && !me.tvolley && !me.eagle) camPlan = null;
}
// (RIDER1) the camera in close on you for `sec` s (the grab)
// (FX1b) your camera pulled wide for `sec` s (your army ult)
export function wideCam(sec) { camPlan = { t0: now() - C.push - .01, kind: 'army', hold: Math.max(0, sec - C.wide) }; }
export function closeUp(sec) { camPlan = { t0: now() - 9, kind: 'grab', hold: 0, close: now() + sec }; }
const kindOf = u => { const id = champOf(u.ti).id; return id === 'titus' ? 'eagle' : id === 'devi' ? 'volley' : id === 'sigrun' ? 'hunt' : id === 'hrolf' ? 'round' : id; };

// ---------- the moments ----------
bus.on('fxmsg', e => {
  const u = e && e.u; if (!u) return;
  const me = G.player;
  if (e.k === 'fxult') {
    const [w0] = String(e.q || '').split(',').map(Number), w = Number.isFinite(w0) ? w0 : ULTFX.wind, kind = kindOf(u), col = fcOf(u);
    clear(u.id); ultStats.winds++;
    if (e.fromNet && u === me) u.uwindMs = performance.now() + w * 1000; // (a joined phone holds its own man still too)
    const ring = decal(ringTex, 3.6, 3.6, { color: col, opacity: .9 }), glow = decal(glowTex, 4, 4, { add: true, from: .5, opacity: .7, color: col });
    place(ring, u.x, u.z, 0, .13); place(glow, u.x, u.z, 0, .11);
    let line = null; const tg = e.a || null;
    if (kind === 'hunt' && tg) { const len = Math.hypot(tg.x - u.x, tg.z - u.z); line = decal(pathTex, tg === me ? 1.4 : .9, Math.max(.5, len), { from: 0, color: RED, opacity: tg === me ? 1 : .55 }); place(line, u.x, u.z, Math.atan2(tg.x - u.x, tg.z - u.z), .14); line.userData.len0 = Math.max(.5, len); if (tg === me) { buzz([40, 30, 40]); hurtEdge(Math.atan2(u.x - tg.x, u.z - tg.z), .8); } }
    if (kind === 'volley' && me && isEnemy(u, me)) { const d = champOf(u.ti).ult || {}; line = decal(pathTex, 1.2, d.len || 18, { from: 0, color: RED, opacity: .45 }); place(line, u.x, u.z, u.face || 0, .14); }
    live.set(u.id, { u, t0: now(), w, kind, ring, glow, line, tg, until: now() + w + (kind === 'volley' ? ((champOf(u.ti).ult || {}).dur || 4) : .15) });
    const mine = u === me;
    sfx.ultRise(u.x, u.z, mine);
    if (kind === 'volley') sfx.tigerRoar(u.x, u.z);
    if (kind === 'round') { sfx.gulp(u.x, u.z); pow(u.x, (u.y || 0) + 3.2, u.z, '*gulp*', '#ffcf6a', 2); }
    // (POSE1) the body through the wind-up: Titus raises his sword, Devi draws and braces, Sigrun crouches, Hrolf chugs
    if (kind === 'eagle') u.act = { name: 'ultRaise', t: G.T, hold: true, wind: true };
    else if (kind === 'volley') { const dur = (champOf(u.ti).ult || {}).dur || 4; u.act = { name: 'volleyDraw', t: G.T, hold: true, wind: true, until: G.T + w + dur }; u.posefx = { name: 'volleyBrace', t: G.T, until: G.T + w + dur }; }
    else if (kind === 'hunt' && !u.mounted) u.act = { name: 'crouch', t: G.T, hold: true, wind: true };
    else if (kind === 'round') u.posefx = { name: 'chug', t: G.T, until: G.T + w };
    if (mine) { banner(u, false); camPlan = { t0: now(), kind, hold: w }; buzz(40); }
    else if (me && isEnemy(u, me) && seen(u)) banner(u, true);
  } else if (e.k === 'fxultoff') { clear(u.id); ultStats.offs++; if (u.act && u.act.wind) u.act = null; if (u.posefx && (u.posefx.name === 'chug' || u.posefx.name === 'volleyBrace')) u.posefx = null; if (u === me) { camPlan = null; ultCam.want = null; u.uwindMs = 0; } }
  else if (e.k === 'fxvhit') { const a = e.a; if (me && (u === me || a === me)) cam.shake = Math.max(cam.shake || 0, ULTFX.volley.perShake); }
  else if (e.k === 'fxhuntend' && e.q === 'kill') {
    ultStats.kills++; const a = u, tg = e.a;
    if (me && (a === me || tg === me)) bus.emit('hitstop', ULTFX.hunt.stop);
    if (a === me && camPlan) camPlan.close = now() + ULTFX.hunt.closeT; else if (a === me) camPlan = { t0: now() - 9, kind: 'hunt', hold: 0, close: now() + ULTFX.hunt.closeT };
    sfx.ultLand(tg ? tg.x : a.x, tg ? tg.z : a.z);
    a.posefx = { name: 'roar', t: G.T + .5 }; // (POSE1: Sigrun roars over him)
  } else if (e.k === 'fxeagleland') {
    const d = champOf(u.ti).ult; if (!d || d.slot === 'special') return; // (Thunder Drop is a special: FX1c)
    sfx.ultLand(u.x, u.z);
  } else if (e.k === 'fxrage' && !(u.rage && u.rage.d && u.rage.d.amber)) { u.posefx = { name: 'roar', t: G.T }; // (POSE1: Berserkergang: she roars, arms flung wide)
  } else if (e.k === 'fxround') { u.posefx = { name: 'toast', t: G.T }; // (POSE1: A Round for the Table: the horn raised)
  } else if (e.k === 'fxrage' && u.rage && u.rage.d && u.rage.d.amber) {
    ultStats.belch++; u.posefx = { name: 'belch', t: G.T }; sfx.belch(u.x, u.z); shockwave(u.x, u.z, ULTFX.lastRound.belchR, 0xffb347); shockwave(u.x, u.z, ULTFX.lastRound.belchR * .6, '#fff1c2');
    spark(u.x, (u.y || 0) + 2, u.z, '#ffd27a', 20); bus.emit('sfx', { name: 'cheer', x: u.x, z: u.z });
    if (me && Math.hypot(me.x - u.x, me.z - u.z) < ULTFX.hit.near) cam.shake = Math.max(cam.shake || 0, ULTFX.hit.shake * .6);
  }
});

// every frame (render/overlay.js): the wind-up's ring tightens and its light rises; the hunt's line follows its man
export function drawUlt() {
  camTick();
  for (let i = shown.length - 1; i >= 0; i--) { const S = shown[i]; if (now() < S.until && now() >= S.until - 9) continue; shown.splice(i, 1); const b = S.b;
    b.style.transition = 'transform .25s ease-in,opacity .25s'; b.style.transform = 'translateX(-110%) skewX(-12deg)'; b.style.opacity = '0'; setTimeout(() => b.remove(), 300); }
  if (!live.size) return;
  const T = now();
  for (const [id, L] of live) {
    const u = L.u, t = T - L.t0, k = Math.min(1, t / L.w);
    if (t > L.w && u.act && u.act.wind && (u.act.until == null || T > u.act.until)) u.act = null; // (POSE1: the wind-up's body lets go; the move's own takes over)
    if (u.dead || T > L.until) { clear(id); continue; }
    if (t <= L.w) {
      place(L.ring, u.x, u.z, 0, .13); L.ring.scale.setScalar(1.25 - .55 * k); L.ring.material.opacity = .6 + .4 * Math.sin(T * 22);
      place(L.glow, u.x, u.z, 0, .11); L.glow.material.opacity = .4 + .5 * k;
      if (Math.random() < .5) spark(u.x + (Math.random() - .5) * 1.2, (u.y || 0) + .3 + k * 2.2, u.z + (Math.random() - .5) * 1.2, fcOf(u), 1);
    } else { L.ring.visible = false; L.glow.material.opacity = Math.max(0, L.glow.material.opacity - .05); }
    if (L.line && L.kind === 'hunt' && L.tg && !L.tg.dead) { const len = Math.hypot(L.tg.x - u.x, L.tg.z - u.z); place(L.line, u.x, u.z, Math.atan2(L.tg.x - u.x, L.tg.z - u.z), .14); L.line.scale.set(1, 1, Math.max(.5, len) / L.line.userData.len0); L.line.material.opacity = .6 + .4 * Math.sin(T * 18); }
    if (L.line && L.kind === 'volley') { place(L.line, u.x, u.z, u.face || 0, .14); L.line.material.opacity = .25 + .2 * Math.sin(T * 10); }
  }
}
