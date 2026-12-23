// Distant soldiers and archers, drawn in batches. (SPLIT2: from heroes.js)
import { TEAMS } from '../config.js';
import { LOOKFX } from '../config/lookfx.js'; import { teamLit } from './rim.js'; // (LOOK1)
import { champOf } from '../champions/index.js';
import * as THREE from 'three';
import { G } from '../core/state.js';
import { scene } from './scene.js';
import { teamMaterial } from './rig/captainrig.js';
import { farTilt, farDuck } from './army3fx.js'; // (ARMY3)
import { on, SRC, heroesOn, hexOf, SCALE, SOLDIER_SCALE } from './heroload.js';

// distant soldiers and archers: one batch per team of the low-detail new soldier, standing (no
// skeleton), with a stride bob and a lean when moving. Hundreds cost a few draw calls.
const FAR_MAX = 600, far = new Map(); let farReset = true, farDrawn = false;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler();
// (LOD2, Arjun 8 Dec) the far figure is the army's own: an archer's look from his champion (Devi's are Chola)
export function lodOf(kind, ti) {
  if (!SRC) return [kind, null];
  if (kind === 'arch' && (champOf(ti).look || {}).archer === 'fabri' && SRC.fabriLod) return ['fabri', SRC.fabriLod]; // (OTHO6)
  if (kind === 'foot' && champOf(ti).fabri && SRC.autoLod) return ['auto', SRC.autoLod];
  if (kind === 'arch') { let a = null; try { a = (champOf(ti).look || {}).archer; } catch (e) {} return a === 'archer_chola' && SRC.cholaLod ? ['chola', SRC.cholaLod] : ['arch', SRC.archLod]; }
  return kind === 'foot' ? ['foot', SRC.spearLod] : kind === 'sword' ? ['sword', SRC.swordLod] : [kind, null];
}
// (LOOK1) a far figure walks: his legs swing at the hip, turned in the vertex program by how far he has gone, so it costs
// the phone's processor nothing. aWalk: [where in his stride, how much]. Only the legs: not what hangs at his sides.
const FW = LOOKFX.farWalk;
function walking(m) {
  m.onBeforeCompile = sh => { sh.vertexShader = 'attribute vec2 aWalk;\n' + sh.vertexShader
    .replace('#include <begin_vertex>', `#include <begin_vertex>
      { float leg = smoothstep(${FW.hip.toFixed(2)}, ${(FW.hip - .18).toFixed(2)}, position.y) * (1. - smoothstep(.22, .3, abs(position.x)));
        float a = sin(aWalk.x + (position.x > 0. ? 0. : 3.14159)) * aWalk.y * leg, c = cos(a), s = sin(a), dy = position.y - (${FW.hip.toFixed(2)});
        transformed.y = ${FW.hip.toFixed(2)} + dy * c - position.z * s; transformed.z = position.z * c + dy * s; }`); };
  m.customProgramCacheKey = () => 'farwalk'; return m;
}
function farBatch(hex, kind, ti) {
  const [k, L] = lodOf(kind, ti), key = hex + (L ? k : ''); let b = far.get(key);
  if (!b) { const g0 = L ? L.geo : SRC.lod, g = new THREE.BufferGeometry(); // (the figure's own arrays, shared; the strides are this batch's)
    for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.setIndex(g0.index); for (const q of g0.groups) g.addGroup(q.start, q.count, q.materialIndex);
    g.setAttribute('aWalk', new THREE.InstancedBufferAttribute(new Float32Array(FAR_MAX * 2), 2)); g.attributes.aWalk.setUsage(THREE.DynamicDrawUsage);
    b = new THREE.InstancedMesh(g, L ? L.mats(hex).map(m => walking(teamLit(m, hex))) : teamMaterial(SRC.soldierMat, hex, .26), FAR_MAX); b.count = 0; b.frustumCulled = false; b.castShadow = true; scene.add(b); far.set(key, b); }
  return b;
}
// a distant archer's hood: a rounded cap in his army's colour with its point, over the helmet (as up close)
let HOOD_GEO = null; const HOOD_AT = new THREE.Matrix4().makeTranslation(0, .6, -.04), _m2 = new THREE.Matrix4();
function farHoodBatch(hex) {
  let b = far.get(hex + 'h');
  if (!b) {
    if (!HOOD_GEO) { HOOD_GEO = new THREE.SphereGeometry(.43, 10, 6, 0, Math.PI * 2, 0, Math.PI * .55); const t = new THREE.ConeGeometry(.17, .42, 8); t.translate(0, .55, .04); HOOD_GEO = mergeTwo(HOOD_GEO, t); }
    b = new THREE.InstancedMesh(HOOD_GEO, new THREE.MeshStandardMaterial({ color: hex, roughness: .9 }), FAR_MAX); b.count = 0; b.frustumCulled = false; b.castShadow = true; scene.add(b); far.set(hex + 'h', b);
  }
  return b;
}
const mergeTwo = (a, b) => { const g = new THREE.BufferGeometry(), A = a.toNonIndexed(), B = b.toNonIndexed(); for (const k of ['position', 'normal']) { const x = A.attributes[k].array, y = B.attributes[k].array, z = new Float32Array(x.length + y.length); z.set(x); z.set(y, x.length); g.setAttribute(k, new THREE.BufferAttribute(z, 3)); } return g; };
let FAR_ON = true; try { FAR_ON = new URLSearchParams(location.search).get('far') !== '0'; } catch (e) { /* on */ } // (?far=0: the old figures far off, for comparison)
export function drawFar(u, a) {
  if (!FAR_ON) return false;
  if (u.dead || u.hidden || u.mounted || (u.kind !== 'foot' && u.kind !== 'arch' && u.kind !== 'sword')) return false; // (C2b: swordsmen too)
  if (on && !SRC) return true; // (still loading: hidden rather than the old figure)
  if (!heroesOn()) return false;
  if (farReset) { for (const b of far.values()) b.count = 0; farReset = false; }
  const b = farBatch(hexOf(u), u.kind, u.ti); if (b.count >= FAR_MAX) return false;
  const sc = SCALE * SOLDIER_SCALE, sp = Math.hypot(u.vx || 0, u.vz || 0), moving = sp > .3;
  if (u._wx != null) { const go = Math.hypot(u.x - u._wx, u.z - u._wz); if (go < 1) u._wp = ((u._wp || (u.id || 0) * 1.7) + go * Math.PI * 2 / FW.stride) % (Math.PI * 2); } u._wx = u.x; u._wz = u.z; // (in step with the ground he covers)
  u._wa = (u._wa || 0) + ((moving ? Math.min(1, sp / 3.5) : 0) - (u._wa || 0)) * .2;
  const bob = Math.abs(Math.cos(u._wp || 0)) * .07 * u._wa;
  _p.set(u.x, (u.y || 0) + (a.lift || 0) - (a.sink || 0) + .998 * sc + bob, u.z);
  const tilt = farTilt(u), duck = farDuck(u); // (ARMY3: an Autootho on its back; a man ducked under a volley)
  _e.set((moving ? .12 : 0) + duck * .3 - tilt * 1.5, u.face + (a.yaw || 0), 0, 'YXZ'); _q.setFromEuler(_e); _s.setScalar(sc); if (duck > 0) { _s.y *= 1 - .22 * duck; _p.y -= .998 * sc * .22 * duck; } if (tilt > 0) _p.y -= .8 * sc * tilt;
  b.geometry.attributes.aWalk && b.geometry.attributes.aWalk.setXY(b.count, u._wp || 0, u._wa * FW.swing);
  b.setMatrixAt(b.count++, _m.compose(_p, _q, _s)); farDrawn = true;
  if (u.kind === 'arch' && !SRC.archLod) { const hb = farHoodBatch(hexOf(u)); if (hb.count < FAR_MAX) hb.setMatrixAt(hb.count++, _m2.multiplyMatrices(_m, HOOD_AT)); }
  return true;
}
// after a frame's drawing: the batches sent for this frame, refilled from the next
export function sweepFar() {
  if (farDrawn) { for (const b of far.values()) { b.instanceMatrix.needsUpdate = true; if (b.geometry.attributes.aWalk) b.geometry.attributes.aWalk.needsUpdate = true; } } else for (const b of far.values()) b.count = 0;
  farDrawn = false; farReset = true;
}

export const warmFar = ti => ['foot', 'arch', 'sword'].map(k => farBatch(TEAMS[0].hex, k, ti)); // (SMOOTH1: their program, built on the menu)
