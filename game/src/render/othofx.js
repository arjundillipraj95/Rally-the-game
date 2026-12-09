// (OTHO2-6) what Otho's machines look like, on every phone. Nets: a camouflaged, half-clear rope net on the ground
// (always visible, subtle; a faint ring while it arms), and on a snap a rope lash, the caught tied up (rope rings round
// them) for the hold. Machines: the scorpion and the Giant Ballista (render/holds.js asks makeMachine for their
// figure: Otho's GLBs from tools/models/otho when they have loaded, else a stand-in built here), turned to their aim,
// a health bar over them, the ballista's time left. Mega: its merge moment. drawOtho() runs every frame (overlay.js).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { bus, G } from '../core/state.js';
import { scene, camera } from './scene.js';
import { decal, place, drop, ringTex } from './fxkit.js';
import { spark, pow, shockwave } from './effects.js';
import { groundY } from '../core/world.js';

const tex = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
// the net: knotted rope in a diamond mesh, fraying at the rim, the colour of dry grass and earth
const netTex = tex(256, 256, (g, w) => {
  const r = w / 2; g.save(); g.beginPath(); g.arc(r, r, r - 6, 0, Math.PI * 2); g.clip();
  g.strokeStyle = 'rgba(122,98,60,.95)'; g.lineWidth = 3.2;
  for (let k = -12; k <= 12; k++) { g.beginPath(); g.moveTo(k * 22 - w, 0); g.lineTo(k * 22 + w, w); g.stroke(); g.beginPath(); g.moveTo(k * 22 + w, 0); g.lineTo(k * 22 - w, w); g.stroke(); }
  g.fillStyle = 'rgba(92,70,40,.95)'; for (let x = 0; x < w; x += 22) for (let y = 0; y < w; y += 22) { g.beginPath(); g.arc(x + 11, y, 3, 0, Math.PI * 2); g.fill(); }
  g.restore(); g.strokeStyle = 'rgba(110,86,52,.9)'; g.lineWidth = 7; g.beginPath(); g.arc(r, r, r - 8, 0, Math.PI * 2); g.stroke();
});
const nets = new Map(); // id -> { m, arm, snapT }
const ties = new Map(); // unit id -> { g, until, o }
const ropeMat = new THREE.MeshLambertMaterial({ color: 0x8a6a3e });
function tie(o, until) {
  let t = ties.get(o.id); if (t) { t.until = until; return; }
  const g = new THREE.Group(), s = o.leader ? 1.3 : 1;
  for (let k = 0; k < 3; k++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(.42 * s, .045, 5, 14), ropeMat); ring.rotation.x = Math.PI / 2 + (k - 1) * .25; ring.position.y = (.55 + k * .42) * s; g.add(ring); }
  scene.add(g); ties.set(o.id, { g, until, o });
}
bus.on('fxmsg', e => {
  if (!e || !e.k) return;
  if (e.k === 'fxnetsnap') { const [x, z] = String(e.q || '').split(',').map(Number); if (Number.isFinite(x)) { shockwave(x, z, 2.5, 0xb08850); spark(x, groundY(x, z) + .6, z, '#c9a66b', 12); pow(x, groundY(x, z) + 2.4, z, 'SNAP!', '#e8c88a'); bus.emit('sfx', { name: 'thud', x, z }); } }
  else if (e.k === 'fxnet' && e.u) bus.emit('sfx', { name: 'swing', x: e.u.x, z: e.u.z });
  else if (e.k === 'fxgbshot') { const [x, z] = String(e.q || '').split(',').map(Number); if (Number.isFinite(x)) { spark(x, groundY(x, z) + 2, z, '#ffe9b0', 8); } }
  else if (e.k === 'fxgb' || e.k === 'fxscorp') { const [x, z] = String(e.q || '').split(',').map(Number); if (Number.isFinite(x)) { spark(x, groundY(x, z) + .5, z, '#d9b77a', e.k === 'fxgb' ? 16 : 8); if (e.k === 'fxgb') pow(x, groundY(x, z) + 4, z, 'THE ORIGINAL', '#ffd27a'); } }
  else if (e.k === 'fxmega' && e.u) { const [, x, z] = String(e.q || '').split(',').map(Number); if (Number.isFinite(x)) { shockwave(x, z, 4, 0xc9a66b); pow(x, groundY(x, z) + 4, z, 'MERGING', '#ffd27a'); } }
  else if (e.k === 'fxmegaon' && e.u) { const u = e.u; spark(u.x, (u.y || 0) + 2, u.z, '#d9b77a', 24); shockwave(u.x, u.z, 5, 0xffc66a); pow(u.x, (u.y || 0) + 5, u.z, 'MEGA AUTOOTHO', '#ffd27a'); bus.emit('sfx', { name: 'heavy', x: u.x, z: u.z }); }
  else if (e.k === 'fxrepair' && e.u) { const [n, x, z] = String(e.q || '').split(',').map(Number); if (Number.isFinite(x)) bus.emit('float', { x, y: groundY(x, z) + 2.2, z, text: '+' + (n | 0), color: '#7dff8a' }); }
});
export function drawOtho() {
  const seen = new Set();
  for (const n of G.nets || []) {
    seen.add(n.id); let v = nets.get(n.id);
    if (!v) { v = { m: decal(netTex, n.r * 2, n.r * 2, { add: false, from: .5, opacity: .0, color: 0xffffff }), arm: decal(ringTex, n.r * 2, n.r * 2, { add: false, from: .5, opacity: .3, color: 0xe8d6a8 }) }; nets.set(n.id, v); }
    const armed = G.T >= n.armAt, snap = n.state === 'snap', k = snap ? Math.max(0, 1 - (G.T - (n.snapT || G.T)) / 1.6) : 1;
    place(v.m, n.x, n.z, n.id * 1.7, .06); v.m.material.opacity = (armed ? .42 : .25) * k; v.m.scale.setScalar(snap ? .55 + .45 * k : 1);
    place(v.arm, n.x, n.z, 0, .07); v.arm.material.opacity = armed ? 0 : .3 + .2 * Math.sin(G.T * 12);
    if (snap) for (const id of n.caught || []) { const o = G.units.find(u => u.id === id); if (o && !o.dead) tie(o, (n.snapT || G.T) + 1.5); }
  }
  for (const [id, v] of nets) if (!seen.has(id)) { drop(v.m); drop(v.arm); nets.delete(id); }
  for (const [id, t] of ties) { if (t.until <= G.T || t.o.dead) { scene.remove(t.g); ties.delete(id); continue; } t.g.position.set(t.o.x, (t.o.y || groundY(t.o.x, t.o.z)) + (t.o.mounted ? 1.4 : 0), t.o.z); t.g.rotation.y = G.T * .5; }
}
// ---------- the machines' figures ----------
const GLB = { sc: null, gb: null }; let loading = false;
function loadGlb() {
  if (loading) return; loading = true; const L = new GLTFLoader();
  for (const [k, f] of [['sc', 'scorpion_otho'], ['gb', 'ballista_otho']]) L.loadAsync(`models/${f}.glb`).then(g => { g.scene.traverse(o => { if (o.isMesh) o.castShadow = true; }); GLB[k] = g.scene; }).catch(() => {});
}
const lam = c => new THREE.MeshLambertMaterial({ color: c });
// a stand-in: a wooden frame on a stand, two bow arms, a bolt in the groove (s: its size)
function standIn(s) {
  const g = new THREE.Group(), wood = lam(0x8a6038), dark = lam(0x5b3d22), bronze = lam(0xb7863b), top = new THREE.Group();
  const leg = new THREE.CylinderGeometry(.06 * s, .08 * s, 1.1 * s, 6);
  for (const a of [0, 2.1, 4.2]) { const l = new THREE.Mesh(leg, dark); l.position.set(Math.sin(a) * .35 * s, .5 * s, Math.cos(a) * .35 * s); l.rotation.set(Math.cos(a) * .3, 0, -Math.sin(a) * .3); g.add(l); }
  const stock = new THREE.Mesh(new THREE.BoxGeometry(.22 * s, .18 * s, 1.5 * s), wood); stock.position.z = .2 * s; top.add(stock);
  const head = new THREE.Mesh(new THREE.BoxGeometry(.7 * s, .34 * s, .3 * s), bronze); head.position.z = .75 * s; top.add(head);
  for (const side of [-1, 1]) { const arm = new THREE.Mesh(new THREE.BoxGeometry(.75 * s, .08 * s, .1 * s), dark); arm.position.set(side * .62 * s, 0, .78 * s); arm.rotation.y = side * -.35; top.add(arm); }
  const bolt = new THREE.Mesh(new THREE.CylinderGeometry(.03 * s, .03 * s, 1.3 * s, 5), lam(0xd9c79c)); bolt.rotation.x = Math.PI / 2; bolt.position.set(0, .12 * s, .3 * s); top.add(bolt);
  top.position.y = 1.08 * s; g.add(top); return { g, top };
}
export function makeMachine(mk, css) {
  loadGlb();
  const s = mk === 'gb' ? 1.9 : 1, src = GLB[mk];
  let g, top;
  if (src) { g = new THREE.Group(); top = src.clone(true); g.add(top); top.scale.setScalar(1); } else ({ g, top } = standIn(s));
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(.5 * s, .32 * s), new THREE.MeshLambertMaterial({ color: css, side: THREE.DoubleSide })); cloth.position.set(0, .7 * s, -.2 * s); g.add(cloth);
  const bar = new THREE.Group(), back = new THREE.Mesh(new THREE.PlaneGeometry(1.2 * s, .14), new THREE.MeshBasicMaterial({ color: 0x111111, transparent: true, opacity: .6, depthTest: false })), fill = new THREE.Mesh(new THREE.PlaneGeometry(1.2 * s, .1), new THREE.MeshBasicMaterial({ color: css, depthTest: false }));
  back.renderOrder = fill.renderOrder = 10; fill.position.z = .001; bar.add(back); bar.add(fill); bar.position.y = (mk === 'gb' ? 2.4 : 1.6) * s; g.add(bar);
  return { g, top, flag: cloth, bar, fill, w: 1.2 * s, mk, glb: !!src };
}
export function poseMachine(o, w, cam = camera) {
  if (!o.glb && GLB[o.mk]) return false; // (its model came in: make it again)
  o.top.rotation.y = w.face || 0;
  const f = Math.max(0, Math.min(1, w.max ? w.hp / w.max : 1)); o.fill.scale.x = Math.max(.001, f); o.fill.position.x = -(1 - f) * o.w / 2;
  if (cam) o.bar.quaternion.copy(cam.quaternion);
  return true;
}
