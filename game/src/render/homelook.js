// HOME2 (Arjun 16 Dec) the home at night under the eclipse: the Sun behind the glass Moon, its light bursting forward
// as the four gods' colours (the style guide's home screen), the valley in moonlight, and a spotlight from above on
// your champion, like a pick. On only while the home stage shows: seedDemo turns it on after building the valley,
// buildWorldView (every battle) turns it off.
import * as THREE from 'three';
import { scene, nightLook, sharp, applyPixelRatio } from './scene.js';

const GODS = ['#ff5a43', '#4a96ff', '#45c46c', '#ffd23a'];
let sky = null, spot = null, cone = null, pool = null, ledge = null, on = false;

// the eclipse, drawn once: moon in the upper middle, corona round it, four rays fanning down; transparent around it
function eclipseTexture() {
  const W = 1024, H = 768, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), cx = W / 2, cy = 230, R = 92;
  // stars, thinning toward the glow
  for (let i = 0; i < 260; i++) { const x = Math.random() * W, y = Math.pow(Math.random(), 1.4) * H * .8, r = Math.random() < .06 ? 2.2 : Math.random() * 1.3 + .4; g.fillStyle = `rgba(255,255,255,${(.3 + Math.random() * .6) * (1 - y / H)})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  // the Sun behind it: a wide warm glow
  let rg = g.createRadialGradient(cx, cy, 0, cx, cy, 420);
  rg.addColorStop(0, 'rgba(255,240,200,.9)'); rg.addColorStop(.25, 'rgba(255,200,110,.45)'); rg.addColorStop(.6, 'rgba(255,150,80,.12)'); rg.addColorStop(1, 'rgba(255,150,80,0)');
  g.fillStyle = rg; g.fillRect(0, 0, W, H);
  // the four rays, fanning forward and down
  g.save(); g.filter = 'blur(14px)'; g.globalCompositeOperation = 'lighter';
  const ends = [[-80, 140], [300, 430], [590, 720], [880, 1110]];
  GODS.forEach((col, i) => {
    const lg = g.createLinearGradient(cx, cy, (ends[i][0] + ends[i][1]) / 2, H);
    lg.addColorStop(0, col + 'ee'); lg.addColorStop(.55, col + '66'); lg.addColorStop(1, col + '00');
    g.fillStyle = lg; g.beginPath(); g.moveTo(cx - 14 + i * 9, cy + 30); g.lineTo(ends[i][0], H); g.lineTo(ends[i][1], H); g.closePath(); g.fill();
  });
  g.restore();
  // corona: a bright ring and fine spikes
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2, r2 = R + 22 + (i % 3) * 22; g.strokeStyle = 'rgba(255,243,201,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx + Math.cos(a) * (R + 6), cy + Math.sin(a) * (R + 6)); g.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); g.stroke(); }
  g.filter = 'blur(6px)'; g.strokeStyle = 'rgba(255,246,220,.95)'; g.lineWidth = 12; g.beginPath(); g.arc(cx, cy, R + 4, 0, Math.PI * 2); g.stroke();
  g.restore();
  // the glass Moon over it
  rg = g.createRadialGradient(cx - 30, cy - 34, 4, cx, cy, R);
  rg.addColorStop(0, 'rgba(255,255,255,.95)'); rg.addColorStop(.5, 'rgba(214,228,255,.75)'); rg.addColorStop(1, 'rgba(138,164,224,.6)');
  g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(238,244,255,.9)'; g.lineWidth = 3; g.stroke();
  // facets
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; const P = [[-48, -44], [0, -68], [52, -32], [40, 36], [-12, 68], [-60, 28]];
  g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo : g.moveTo).call(g, cx + x, cy + y)); g.closePath(); P.forEach(([x, y]) => { g.moveTo(cx, cy); g.lineTo(cx + x, cy + y); }); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// a soft round glow (the spotlight's pool on the ground)
function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, 'rgba(255,240,210,.9)'); rg.addColorStop(.5, 'rgba(255,230,190,.35)'); rg.addColorStop(1, 'rgba(255,230,190,0)');
  g.fillStyle = rg; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}
function build() {
  sky = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: eclipseTexture(), transparent: true, depthWrite: false, fog: false }));
  sky.renderOrder = -5; // (behind everything nearer than it: his castle stands in front of it) sky.frustumCulled = false;
  spot = new THREE.SpotLight(0xfff1d6, 70, 16, .28, .5, 1.3); spot.castShadow = false;
  // the beam you can see: an open cone, brightest at the top
  const cg = new THREE.CylinderGeometry(.15, 2.1, 8, 32, 1, true); cg.translate(0, -4, 0);
  const cols = []; const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 - (p.getY(i) + 8) / 8; cols.push(k, k, k); }
  cg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  cone = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ color: 0xfff1d6, vertexColors: true, transparent: true, opacity: .06, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  pool = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2;
  // the stone ledge he stands on: a low, rough slab of dark rock
  const lg = new THREE.CylinderGeometry(2.6, 3.1, .5, 18, 1); const lp = lg.attributes.position;
  for (let i = 0; i < lp.count; i++) { const a = Math.atan2(lp.getZ(i), lp.getX(i)), r = 1 + .08 * Math.sin(a * 5) + .05 * Math.sin(a * 11); lp.setX(i, lp.getX(i) * r); lp.setZ(i, lp.getZ(i) * r); if (lp.getY(i) > 0) lp.setY(i, lp.getY(i) + .04 * Math.sin(a * 7)); }
  lg.computeVertexNormals();
  ledge = new THREE.Mesh(lg, new THREE.MeshStandardMaterial({ color: 0x3a3646, roughness: .95 })); ledge.receiveShadow = true;
}
export function homeLookOn() {
  if (!sky) build();
  if (!on) { scene.add(sky, spot, spot.target, cone, pool, ledge); on = true; }
  nightLook(1); // (the valley by moonlight: the fill stays up so he reads)
  sharp.on = true; applyPixelRatio(); // (HOME3: your champion sharp, not at the battle's resolution)
}
export function homeLookOff() {
  if (sharp.on) { sharp.on = false; applyPixelRatio(); } // (HOME3: back to the battle's rung)
  if (!on) return; scene.remove(sky, spot, spot.target, cone, pool, ledge); on = false;
}
const _d = new THREE.Vector3();
// each frame on the home: the eclipse hangs far behind him, square to the camera; the spotlight stays over his head
export function homeLookTick(camera, cap) {
  if (!on || !cap) return;
  const y = cap.baseY ?? cap.y ?? 0; // (the ledge's height, whatever his stance lifts him by)
  _d.set(cap.x - camera.position.x, 0, cap.z - camera.position.z).normalize();
  const D = 30, h = y + 1.5, R = 3; sky.position.set(cap.x + _d.x * D - _d.z * R, h, cap.z + _d.z * D + _d.x * R); // (a little to his right: the moon over the middle of the screen)
  sky.scale.set(36, 27, 1); sky.lookAt(camera.position.x, h, camera.position.z);
  spot.position.set(cap.x, y + 8.5, cap.z); spot.target.position.set(cap.x, y, cap.z); spot.target.updateMatrixWorld();
  cone.position.set(cap.x, y + 8.5, cap.z); pool.position.set(cap.x, y + .28, cap.z); ledge.position.set(cap.x, y + .02, cap.z);
}
