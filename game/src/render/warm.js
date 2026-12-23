// SMOOTH1: the graphics programs a battle needs, built before it shows. A program built the moment something is first
// drawn freezes a phone for that frame. On the menu, one figure per idle moment: every champion and soldier, on foot and
// mounted, and the shared effects already in the scene. When a battle's world is up, whatever is left, at once, under the veil.
import * as THREE from 'three';
import { renderer, scene, camera, sun } from './scene.js';
import { CHAMPS } from '../champions/index.js';
import { G } from '../core/state.js';
import { heroesOn, make } from './heroload.js';
import { warmFar } from './herofar.js';
import { hitPieces } from './bodyhit.js';

const kept = [], seen = new Set(); // (the materials are kept: a program lives only as long as something uses it)
let light = null;
function stage() { // the battle's own lights and fog (the home has a spotlight more, which is another program)
  if (!light) { light = new THREE.Scene(); light.fog = new THREE.Fog(0xffffff, 1, 2); const d = new THREE.DirectionalLight(); light.add(new THREE.HemisphereLight(), d); light.userData.d = d; }
  light.userData.d.castShadow = sun.castShadow; return light;
}
function build(root) {
  root.traverse(o => { for (const m of [].concat(o.material || [])) { kept.push(m); for (const k of ['map', 'normalMap', 'alphaMap', 'roughnessMap', 'metalnessMap', 'emissiveMap']) { const t = m[k]; if (t && t.image && !seen.has(t)) { seen.add(t); renderer.initTexture(t); } } } });
  renderer.compile(root, camera, stage());
}
function figure(id, kind, mounted, tier = 0) {
  const old = G.champs, ti = G.myTi === 0 ? 1 : 0; let h = null;
  G.champs = (old || []).slice(); G.champs[ti] = id;
  try { h = make({ id: -1, ti, kind, mounted, tier, x: 0, y: 0, z: 0, hp: 1, max: 1, leader: kind === 'captain' }); }
  catch (e) { console.warn('warm', id, kind, e.message); } finally { G.champs = old; }
  if (!h) return;
  const top = h.U || h.R.root; scene.remove(top); build(top);
}
const jobs = [];
function next() {
  if (G.state === 'play' || G.state === 'intro') { setTimeout(next, 4000); return; } // (never in a battle)
  const j = jobs.shift(); if (!j) return;
  try { j(); } catch (e) { console.warn('warm', e.message); }
  (window.requestIdleCallback || (f => setTimeout(f, 60)))(next, { timeout: 400 });
}
export function warmMenu() {
  if (!heroesOn()) { setTimeout(warmMenu, 500); return; }
  jobs.push(() => warmFar(G.myTi === 0 ? 1 : 0).forEach(b => b && build(b)));
  const shared = []; scene.traverse(o => { if (o.isInstancedMesh || o.isPoints) shared.push(o); });
  jobs.push(() => renderer.compile({ traverse: f => shared.forEach(f), traverseVisible() {} }, camera, stage()));
  for (const c of Object.values(CHAMPS)) { const rec = c.recruits || [];
    jobs.push(() => figure(c.id, 'captain', false), () => figure(c.id, 'captain', true));
    for (const k of rec) if (k !== 'thrower') jobs.push(() => figure(c.id, k, k === 'cav')); }
  for (const [id, k] of [['titus', 'foot'], ['titus', 'arch'], ['hrolf', 'ram']]) for (const t of [1, 2]) jobs.push(() => figure(id, k, false, t)); // (ARMY2: upgraded soldiers' looks)
  jobs.push(() => build(hitPieces())); // (HIT4: the marks a special leaves)
  next();
}
export function warmBattle() { try { renderer.compile(scene, camera); } catch (e) { console.warn('warm', e.message); } }
export const warmLeft = () => jobs.length; // (tests)
