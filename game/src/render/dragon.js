// (DRAGON1) the god dragon, drawn from a record D { c: whose god, t: seconds since its arrival began, x, z, face }: the model
// (tools/models/dragon/build_dragon.py) in its god's colours, posed by code, and the same figure made of water. The arrivals
// (render/arrive.js) say how much of it shows and what it's made of through D.show.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skinClone } from 'three/addons/utils/SkeletonUtils.js';
import { DRAGON } from '../config/dragon.js';
import { groundY } from '../core/world.js';
import { scene } from './scene.js';
import { WATER } from './water.js';
import { houndRig, poseHound, rest } from './rig/houndrig.js';

const BONES = ['body', 'chest', 'neck1', 'neck2', 'head', 'jaw', 'tail1', 'tail2', 'tail3', 'tail4', 'armL', 'foreL', 'tipL', 'finL', 'armR', 'foreR', 'tipR', 'finR'];
let SRC = null, loading = null;
export function loadDragon() { return loading || (loading = new GLTFLoader().loadAsync('models/dragon.glb').then(g => { SRC = g.scene; return SRC; }).catch(e => { loading = null; throw e; })); }
export const dragonReady = () => !!SRC;

// its material: the stone-grey picture gives light and shade; the mask (emissiveMap) says what is hide, belly and horn, wing
// skin, or glows. lo, hi: only what's above lo and below hi (world metres) shows, torn at the edge; stone, dark, hot: 0..1
const NOISE = `float dN(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); 
  #define DH(q) fract(sin(dot(q, vec3(127.1,311.7,74.7))) * 43758.5453)
  return mix(mix(mix(DH(i),DH(i+vec3(1,0,0)),f.x),mix(DH(i+vec3(0,1,0)),DH(i+vec3(1,1,0)),f.x),f.y),mix(mix(DH(i+vec3(0,0,1)),DH(i+vec3(1,0,1)),f.x),mix(DH(i+vec3(0,1,1)),DH(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
const WPOS = s => s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDw;').replace('#include <project_vertex>', '#include <project_vertex>\nvDw = (modelMatrix * vec4(transformed, 1.)).xyz;');
function hideMaterial(src, c) {
  const L = DRAGON.looks[c], m = src.clone(), col = h => new THREE.Color(h);
  const U = m.userData.U = { uHide: { value: col(L.hide) }, uPale: { value: col(L.pale) }, uSkin: { value: col(L.skin) }, uGlow: { value: col(L.glow) }, uGlowK: { value: L.glowK }, uLo: { value: -99 }, uHi: { value: 999 }, uStone: { value: 0 }, uDark: { value: 0 }, uHot: { value: 0 }, uEdge: { value: 0 }, uSolid: { value: 1 }, uT: WATER.time };
  m.emissive = new THREE.Color(0xffffff); m.emissiveIntensity = 1; m.roughness = .62; m.side = THREE.DoubleSide; if (m.normalScale) m.normalScale.set(1.1, 1.1);
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); WPOS(s);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDw; uniform vec3 uHide, uPale, uSkin, uGlow; uniform float uGlowK, uLo, uHi, uStone, uDark, uHot, uEdge, uSolid, uT;\n' + NOISE)
      .replace('#include <map_fragment>', `float dn = dN(vDw * 1.7) + .5 * dN(vDw * 4.1 + 7.); float dy = vDw.y + (dn - .75) * 1.5; if (dy < uLo || dy > uHi) discard;
      #include <map_fragment>
      vec3 dm = texture2D(emissiveMap, vEmissiveMapUv).rgb; float dl = dot(diffuseColor.rgb, vec3(.3,.55,.15)) * 2.9;
      vec3 dc = mix(mix(uHide, uPale, dm.r), uSkin, clamp(dm.g * 1.6, 0., 1.)) * dl * (1. + dm.g * .9); dc = mix(dc, vec3(.33,.31,.27) * dl * (.75 + .5 * dn), uStone);
      diffuseColor.rgb = mix(dc, vec3(.05,.045,.04), uDark); diffuseColor.a *= uSolid;`)
      .replace('#include <emissivemap_fragment>', `float de = (1. - smoothstep(0., .9, min(dy - uLo, uHi - dy))) * uEdge;
      float drim = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 3.); totalEmissiveRadiance = uGlow * (drim * .13 * (1. - uStone) * (1. - uDark) + dm.b * uGlowK * (1. - uDark) + de * 1.8 + uHot * (.12 + 1.1 * pow(dn / 1.5, 3.)) );`); };
  m.customProgramCacheKey = () => 'dragon'; return m;
}
// the same figure, all water: clear, its surface running down it, white where it breaks
function waterFigure() {
  const m = new THREE.MeshPhongMaterial({ color: 0x3f9fd0, specular: 0xe8f8ff, shininess: 160, transparent: true, opacity: .8, side: THREE.FrontSide });
  const U = m.userData.U = { uLo: { value: -99 }, uHi: { value: 999 }, uT: WATER.time, uSwell: { value: 1 } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); WPOS(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT, uSwell;').replace('#include <skinning_vertex>', `#include <skinning_vertex>
      transformed += normalize(objectNormal) * uSwell * (.012 + .007 * sin(transformed.y * 46. + uT * 9.) + .006 * sin(transformed.x * 39. - uT * 7. + transformed.z * 31.));`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDw; uniform float uLo, uHi, uT;\n' + NOISE)
      .replace('#include <map_fragment>', `float wn = dN(vec3(vDw.x * 1.3, vDw.y * .8 + uT * 5., vDw.z * 1.3)) + .5 * dN(vec3(vDw.x * 3.1, vDw.y * 2. + uT * 9., vDw.z * 3.1)); float wy = vDw.y + (wn - .75) * 1.8; if (wy < uLo || wy > uHi) discard;
      float foam = smoothstep(.98, 1.25, wn) + (1. - smoothstep(0., 1.3, min(wy - uLo, uHi - wy))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.9,.98,1.), clamp(foam, 0., 1.) * .85); diffuseColor.a = clamp(.62 + foam * .4, 0., 1.);`)
      .replace('#include <opaque_fragment>', `float fr = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 2.); outgoingLight += vec3(.35,.75,.95) * fr * .7; diffuseColor.a = min(1., diffuseColor.a + fr * .4);
      #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'dragonwater'; return m;
}
const made = {};
function make(c) {
  if (made[c]) return made[c]; if (!SRC) return null;
  const s = skinClone(SRC), R = houndRig(s, BONES, .2); R.root.scale.setScalar(DRAGON.scale); R.first = true;
  s.traverse(o => { if (o.isSkinnedMesh) R.mesh = o; }); const src = R.mesh.material; R.mesh.material = hideMaterial(src, c); R.mesh.material.shadowSide = THREE.FrontSide;
  const w = new THREE.SkinnedMesh(R.mesh.geometry, waterFigure()); w.bind(R.mesh.skeleton, R.mesh.bindMatrix); w.frustumCulled = false; w.renderOrder = 2; w.visible = false; R.mesh.parent.add(w); R.water = w;
  scene.add(R.root); return (made[c] = R);
}
export const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// ---------- poses. A wing: up (raised), back (swept), fold (0 open, 1 shut along the body) ----------
export function wings(P, up, back, fold, d = 0) {
  for (const [k, s] of [['L', 1], ['R', -1]]) { const u = up + d * s;
    P['arm' + k] = [0, s * (back + .75 * fold), s * (u + .35 * fold)]; P['fore' + k] = [-.25 * fold, s * -.35 * fold, s * .12 * fold]; P['tip' + k] = [.5 * fold, s * 1.35 * fold, s * -.55 * fold]; P['fin' + k] = [.3 * fold, s * .75 * fold, s * -.3 * fold]; }
}
export function still(T) { // standing, breathing
  const P = rest(), b = Math.sin(T * 1.7); delete P.neck; P.neck1 = [b * .02, 0, 0]; P.neck2 = [.04 - b * .02, Math.sin(T * .6) * .06, 0]; P.head = [.05, Math.sin(T * .6 - .5) * .1, 0]; P.jaw = [-.42 + .05 * b, 0, 0]; P.chest = [b * .012, 0, 0]; P.y = b * .002;
  P.tail1 = [0, Math.sin(T * .9) * .1, 0]; P.tail2 = [0, Math.sin(T * .9 - .7) * .14, 0]; P.tail3 = [0, Math.sin(T * .9 - 1.4) * .18, 0]; P.tail4 = [.05, Math.sin(T * .9 - 2.1) * .2, 0]; wings(P, .04 + b * .03, .1, .28); return P;
}
// curled up tight, as it lies inside its rock or under the earth
export function curled(P, k) {
  P.y -= .085 * k; P.pitch += .05 * k; P.chest[0] += .2 * k; P.neck1[0] += .75 * k; P.neck2[0] += .75 * k; P.head[0] += .25 * k; P.jaw[0] = -.45; const c = 1 - k;
  for (const [n, a] of [['tail1', .55], ['tail2', .8], ['tail3', .85], ['tail4', .8]]) P[n][1] = P[n][1] * c + a * k; wings(P, .04 * c - .25 * k, .1 * c + .1 * k, .28 * c + 1 * k);
}
// the arrival's last part, the same for all four (seconds from the reveal): gathers itself, throws its wings open past their
// rest, roars, settles onto its feet
export function rise(P, t, T) {
  const up = ss(.05, .75, t), open = ss(.25, .72, t), over = ss(.25, .72, t) * (1 - ss(.85, 1.6, t)), roar = ss(.6, .85, t) * (1 - ss(1.35, 1.75, t)), drop = ss(1.15, 1.35, t) * (1 - ss(1.4, 1.8, t));
  curled(P, 1 - up); wings(P, .04 + .5 * over - .25 * (1 - up) + Math.sin(t * 22) * .03 * roar, .1 - .28 * over, (1 - open) + .28 * open * (1 - over));
  P.pitch += -.16 * over + .05 * drop; P.y += .012 * over - .02 * drop; P.neck1[0] += -.35 * roar + .1 * drop; P.neck2[0] += -.3 * roar + .1 * drop; P.head[0] += .25 * roar; P.jaw[0] = P.jaw[0] * (1 - roar) + .12 * roar; P.head[2] = Math.sin(t * 31) * .03 * roar; P.tail1[0] += .16 * over; P.tail2[0] += .12 * over;
}
// place it, pose it, show it. show: { lo, hi, stone, dark, hot, edge, water: [lo, hi] or null, y: metres off the ground, on }
export function drawDragon(D, P, rate, dt) {
  for (const c in made) if (+c !== D.c) made[c].root.visible = false;
  const R = make(D.c); if (!R) return null; const S = D.show, U = R.mesh.material.userData.U, gy = groundY(D.x, D.z);
  R.root.visible = S.on || !!S.water; R.mesh.visible = S.on; R.water.visible = !!S.water; if (!R.root.visible && !S.force) { R.first = true; return R; } // (force: posed though nothing shows)
  U.uLo.value = gy + (S.lo ?? -99); U.uHi.value = gy + (S.hi ?? 999); U.uStone.value = S.stone || 0; U.uDark.value = S.dark || 0; U.uHot.value = S.hot || 0; U.uEdge.value = S.edge || 0; U.uSolid.value = S.solid ?? 1; R.mesh.material.transparent = (S.solid ?? 1) < 1; U.uGlowK.value = DRAGON.looks[D.c].glowK * (S.glow ?? .8);
  if (S.water) { const W = R.water.material.userData.U; W.uLo.value = gy + S.water[0]; W.uHi.value = gy + S.water[1]; }
  R.mesh.castShadow = (S.lo ?? -99) < 2 && (S.hi ?? 999) > 6; R.root.position.set(D.x + (S.x || 0), gy + (S.y || 0), D.z + (S.z || 0)); R.root.rotation.set(0, D.face + (S.turn || 0), 0); poseHound(R, P, R.first ? 1e4 : rate, dt || .016); R.first = false; return R;
}
export function hideDragon() { for (const c in made) { made[c].root.visible = false; made[c].first = true; } }
