// Batched soldier drawing. Every body part of every soldier is one instance in a shared
// InstancedMesh per part type, so 100+ soldiers cost about 25 draw calls instead of thousands.
// Each soldier has a small skeleton (root, body, legs, arms, shield, spear) posed every frame.
// Factions change the look only: Romans (galea, scutum, gladius), Greeks (bronze Corinthian helmet,
// round hoplon), barbarians (hair and beards, bare chests, round wooden shields, axes).
import { basicOn } from '../core/sim/basics.js'; // (HIT4)
import * as THREE from 'three';
import { TEAMS, CRESTS, EXEC, NEUTRAL, FEEL, QUALITY } from '../config.js';
import { G, isEnemyTi, isFfa, colorOf, bus, ARMIES } from '../core/state.js';
import { braced } from '../core/sim.js';
import { spearman } from '../champions/army.js';
import { lookOf, slotOf, SLOT_IX } from '../core/look.js';
import { scene, shadowsOn, camera } from './scene.js';
import { camTarget } from './camera.js';
import { trail, slash, pow, dust, spark, bladeTrail } from './effects.js';
import { groundY } from '../core/world.js';
import { quality, fight, markFight } from './quality.js';
import { drawHero, drawFar, sweepHeroes, heroBlade, heroBlow } from './heroes.js';
import { heroesOn } from './heroload.js';
import { crowdPlan, isFull } from './crowd.js';
import { paceFrame, inView, poseDue } from './pace.js'; // (SMOOTH1)
import { PACE } from '../config/smooth.js';
import { loadClipBody } from './rig/cliprig.js';
import { ANIM } from '../config.js';
// F8: the soldier's painted body on the shared skeleton, with its clips, for the batched soldiers (F1).
// Loaded only when asked for: nothing draws it yet.
let soldierBody = null;
export const loadSoldierBody = () => soldierBody || (soldierBody = loadClipBody(ANIM.soldierFile));
if (import.meta.env.DEV) window.__soldierBody = loadSoldierBody;

const MAX_UNITS = 320;

// ---------- geometry ----------
// Segment counts bumped a notch over the original low-poly pass for smoother silhouettes —
// same rig and part count per unit, so the draw-call/instance budget is unchanged.
const scutum = (() => { const g = new THREE.CylinderGeometry(1, 1, 1.15, 14, 1, true, -.42, .84); g.translate(0, 0, -1); return g; })();
const hoplon = (() => { const g = new THREE.SphereGeometry(.95, 24, 8, 0, Math.PI * 2, 0, .7); g.rotateX(Math.PI / 2); g.translate(0, 0, -.95 * Math.cos(.7)); g.scale(1, 1, .6); return g; })();
const roundShield = (() => { const g = new THREE.CylinderGeometry(.5, .5, .08, 22); g.rotateX(Math.PI / 2); return g; })();
// Everything soft and round: capsule limbs, bean-shaped bodies, pebble boots and egg-shaped crests,
// so the soldiers read as chunky toys rather than stacked boxes.
const ellip = (rx, ry, rz, w = 10, h = 7) => { const g = new THREE.SphereGeometry(1, w, h); g.scale(rx, ry, rz); return g; };
const lathe = (pts, seg = 14) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const capsule = (r, len, cap = 3, seg = 8) => new THREE.CapsuleGeometry(r, len, cap, seg);
// Shield emblems: flat shapes laid on the shield face (eagle wings, a sun, a thunderbolt), about .6 across.
const shape = (pts, holes = []) => { const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); for (const h of holes) sh.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y)))); return new THREE.ShapeGeometry(sh); };
const emEagle = shape([[0, .2], [.08, .1], [.34, .2], [.3, .06], [.36, .02], [.24, -.06], [.1, -.04], [.08, -.24], [0, -.16], [-.08, -.24], [-.1, -.04], [-.24, -.06], [-.36, .02], [-.3, .06], [-.34, .2], [-.08, .1]]);
const emSun = (() => { const p = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? .19 : .3; p.push([Math.sin(a) * r, Math.cos(a) * r]); } return shape(p); })();
const emBolt = shape([[.06, .3], [-.14, .02], [-.01, .02], [-.08, -.3], [.15, .04], [.02, .04], [.12, .3]]);
const GEO = {
  emEagle, emSun, emBolt,
  leg: capsule(.15, .44, 2, 7),
  boot: (() => { const g = ellip(.13, .1, .19, 8, 6); g.translate(0, .02, .03); return g; })(),
  greave: capsule(.17, .16, 2, 7),
  // a rounded barrel: narrow waist, full chest, soft shoulders
  torso: lathe([[0, -.42], [.3, -.41], [.4, -.33], [.45, -.14], [.47, .06], [.45, .22], [.39, .34], [.26, .42], [0, .45]]),
  skirt: lathe([[.4, .17], [.45, .1], [.52, -.08], [.54, -.14], [.5, -.18], [.4, -.19], [.36, -.14], [.4, .17]]),
  belt: (() => { const g = new THREE.TorusGeometry(.43, .07, 5, 14); g.rotateX(Math.PI / 2); return g; })(),
  head: new THREE.SphereGeometry(.4, 16, 12),
  helm: new THREE.SphereGeometry(.44, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
  corinth: new THREE.SphereGeometry(.47, 16, 10, 0, Math.PI * 2, 0, Math.PI * .52),
  cone: new THREE.ConeGeometry(.44, .7, 16),
  hood: new THREE.SphereGeometry(.45, 18, 10, 0, Math.PI * 2, 0, Math.PI * .6),
  brim: new THREE.CylinderGeometry(.62, .66, .05, 22),
  // a horsehair brush: the top half of an egg, sitting flat on the helmet
  crest: (() => { const g = new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(.06, .24, .33); g.translate(0, -.11, 0); return g; })(),
  cheek: ellip(.05, .16, .13, 8, 6),
  pauldron: (() => { const g = new THREE.SphereGeometry(.17, 12, 8, 0, Math.PI * 2, 0, Math.PI * .55); g.scale(1, .8, 1.1); return g; })(),
  nose: capsule(.04, .16, 3, 6),
  knob: new THREE.SphereGeometry(.09, 10, 8),
  hair: new THREE.SphereGeometry(.45, 18, 10, 0, Math.PI * 2, 0, Math.PI * .55),
  beard: ellip(.23, .17, .12),
  hand: new THREE.SphereGeometry(.12, 8, 6),
  dent: (() => { const g = new THREE.SphereGeometry(.07, 8, 6); g.scale(1, .8, .35); return g; })(),
  crack: new THREE.BoxGeometry(.035, .42, .02),
  greathelm: new THREE.CylinderGeometry(.45, .47, .72, 16),
  slit: new THREE.BoxGeometry(.5, .07, .05), bar: new THREE.BoxGeometry(.07, .5, .05),
  visor: new THREE.BoxGeometry(.52, .26, .12),
  laurel: new THREE.TorusGeometry(.43, .06, 5, 18),
  plume: (() => { const g = new THREE.SphereGeometry(1, 10, 8); g.scale(.07, .42, .2); return g; })(),
  wing: (() => { const g = new THREE.SphereGeometry(1, 10, 6); g.scale(.34, .06, .16); return g; })(),
  circlet: new THREE.TorusGeometry(.42, .045, 8, 22),
  mantle: (() => { const g = new THREE.TorusGeometry(.42, .14, 6, 14); g.rotateX(Math.PI / 2); return g; })(),
  face: new THREE.PlaneGeometry(.58, .3),
  arm: capsule(.12, .34, 2, 7),
  blade: new THREE.BoxGeometry(.07, .07, 1.0),
  gladius: new THREE.BoxGeometry(.09, .06, .72),
  guard: new THREE.BoxGeometry(.32, .06, .06),
  haft: new THREE.CylinderGeometry(.04, .04, 1.05, 8),
  axeHead: new THREE.BoxGeometry(.05, .36, .26),
  shaft: new THREE.CylinderGeometry(.04, .04, 3.0, 7),
  tip: new THREE.ConeGeometry(.09, .35, 7),
  bow: new THREE.TorusGeometry(.6, .035, 6, 18, Math.PI),
  quiver: capsule(.12, .5, 2, 7),
  scutum, hoplon, roundShield,
  rim: new THREE.TorusGeometry(.6, .05, 8, 28),
  woodRim: new THREE.TorusGeometry(.5, .04, 8, 24),
  boss: new THREE.SphereGeometry(.13, 12, 8),
  shadow: new THREE.CircleGeometry(.62, 18),
  ring: new THREE.RingGeometry(.8, 1.0, 28),
  // (READ1) yours: the usual ring with an arrowhead on its edge the way you face (local -y is ahead once laid flat)
  ringMe: (() => { const r = new THREE.RingGeometry(.8, 1.0, 28).toNonIndexed(), p = [...r.attributes.position.array, -.3, -1.06, 0, 0, -1.7, 0, .3, -1.06, 0];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g; })(),
  cape: new THREE.PlaneGeometry(.9, 1.1),
};

// Faces: one painted texture per expression, swapped per soldier by what he's going through.
const INK = '#1b1512';
function faceTex(draw) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d');
  x.fillStyle = INK; x.strokeStyle = INK; x.lineCap = 'round'; x.lineJoin = 'round';
  draw(x);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const eyes = (x, rx = 7, ry = 9, y = 26) => { x.beginPath(); x.ellipse(40, y, rx, ry, 0, 0, Math.PI * 2); x.ellipse(88, y, rx, ry, 0, 0, Math.PI * 2); x.fill(); };
const brows = (x, l1, l2, w = 7) => { x.lineWidth = w; x.beginPath(); x.moveTo(24, l1); x.lineTo(54, l2); x.moveTo(104, l1); x.lineTo(74, l2); x.stroke(); };
const FACES = {
  // determined: the old face
  normal: faceTex(x => { eyes(x); brows(x, 10, 17); x.beginPath(); x.moveTo(64, 48); x.quadraticCurveTo(44, 42, 30, 56); x.quadraticCurveTo(46, 50, 64, 54); x.quadraticCurveTo(82, 50, 98, 56); x.quadraticCurveTo(84, 42, 64, 48); x.fill(); }),
  // mid-swing war cry: furious brows, squinting, mouth wide open
  yell: faceTex(x => { eyes(x, 8, 5, 28); brows(x, 8, 22, 8); x.beginPath(); x.ellipse(64, 50, 17, 11, 0, 0, Math.PI * 2); x.fill(); x.fillStyle = '#c0474b'; x.beginPath(); x.ellipse(64, 55, 9, 4, 0, 0, Math.PI * 2); x.fill(); }),
  // just got hit: eyes screwed shut (> <), mouth stretched in a wince
  ouch: faceTex(x => { x.lineWidth = 6; x.beginPath(); x.moveTo(30, 18); x.lineTo(48, 26); x.lineTo(30, 34); x.moveTo(98, 18); x.lineTo(80, 26); x.lineTo(98, 34); x.stroke();
    x.lineWidth = 5; x.beginPath(); x.moveTo(40, 52); x.lineTo(50, 46); x.lineTo(58, 52); x.lineTo(66, 46); x.lineTo(74, 52); x.lineTo(82, 46); x.lineTo(90, 52); x.stroke(); }),
  // stunned: spiral eyes and a wobbly mouth
  dizzy: faceTex(x => { x.lineWidth = 3.5; for (const cx of [40, 88]) { x.beginPath(); for (let a = 0; a < 14; a += .3) { const r = a * .75; x.lineTo(cx + Math.cos(a) * r, 26 + Math.sin(a) * r); } x.stroke(); }
    x.lineWidth = 5; x.beginPath(); x.moveTo(38, 52); for (let i = 0; i <= 8; i++) x.lineTo(38 + i * 6.5, 52 + (i % 2 ? -5 : 4)); x.stroke(); }),
  // captain's down or nearly dead: worried brows, wide eyes, small "o"
  scared: faceTex(x => { x.fillStyle = '#fff'; eyes(x, 10, 12, 28); x.fillStyle = INK; eyes(x, 4, 5, 30); brows(x, 18, 8, 6); x.lineWidth = 5; x.beginPath(); x.ellipse(64, 52, 6, 7, 0, 0, Math.PI * 2); x.stroke(); }),
  // gone: X eyes and the tongue out
  dead: faceTex(x => { x.lineWidth = 6; for (const cx of [40, 88]) { x.beginPath(); x.moveTo(cx - 9, 17); x.lineTo(cx + 9, 35); x.moveTo(cx + 9, 17); x.lineTo(cx - 9, 35); x.stroke(); }
    x.lineWidth = 5; x.beginPath(); x.moveTo(44, 48); x.lineTo(84, 48); x.stroke(); x.fillStyle = '#d75a6a'; x.beginPath(); x.ellipse(72, 55, 7, 8, 0, 0, Math.PI * 2); x.fill(); }),
};
const EXPRS = Object.keys(FACES);
if (import.meta.env.DEV) window.__faces = FACES; // dev-only: lets tests look at the expressions

// White materials take their color from each instance (skin, team color, wood, bronze...).
// Cloth and skin use soft two-tone cartoon shading; metal keeps a shine so helmets still gleam.
const TOON = (() => { const d = new Uint8Array([150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 3, 1); t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
export const MAT = {
  plain: new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: TOON }),
  plain2: new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: TOON, side: THREE.DoubleSide }),
  metal: new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 80, specular: 0x8a8a8a }),
  shadow: new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .28, depthWrite: false }),
  ring: new THREE.MeshBasicMaterial({ color: 0xffcf3a, transparent: true, opacity: .8, side: THREE.DoubleSide, depthWrite: false }),
  ringMe: new THREE.MeshBasicMaterial({ color: 0xffcf3a, transparent: true, opacity: .8, side: THREE.DoubleSide, depthWrite: false, depthTest: false }), // (READ1: seen through the crowd)
  ringAlly: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .45, side: THREE.DoubleSide, depthWrite: false }),
  // (CAM1) every other champion stands on a thin ring in his faction's colour: from above, friend and foe at a glance
  ...Object.fromEntries(TEAMS.map((t, c) => ['ringC' + c, new THREE.MeshBasicMaterial({ color: t.hex, transparent: true, opacity: .75, side: THREE.DoubleSide, depthWrite: false })])),
};
for (const k of EXPRS) MAT['face_' + k] = new THREE.MeshBasicMaterial({ map: FACES[k], transparent: true, depthWrite: false });
const TINTED = new Set(['plain', 'plain2', 'metal']);
const GROUND = new Set(['shadow', 'ring', 'ringAlly', 'ringMe']); // (a champion's model draws only these of ours)
const NO_SHADOW = new Set(['shadow', 'ring', 'ringMe', 'ringAlly', 'ringC0', 'ringC1', 'ringC2', 'ringC3', ...EXPRS.map(k => 'face_' + k)]);

const col = h => new THREE.Color(h);
const C = {
  skin: [0xf2d6bc, 0xe4bc98, 0xc8966e].map(col), hair: [0xe0b85c, 0xb5602a, 0x5a3a22, 0x2e2420].map(col),
  steel: col(0xa6adb8), bronze: col(0xc8903c), wood: col(0x6b4a2e), leather: col(0x4e3420), gold: col(0xffcf3a), linen: col(0xece2c8), fur: col(0x7a5a3c),
  team: TEAMS.map(t => col(t.hex)), dark: TEAMS.map(t => col(t.hex).multiplyScalar(.62)),
};
const hash = u => (Math.imul(u.id | 0, 2654435761) >>> 0);
const skinOf = u => C.skin[hash(u) % 3], hairOf = u => C.hair[(hash(u) >>> 4) % 4];
// what an army wears: its captain's wardrobe (core/look.js); `W(u, 'helm')` is the pick for that slot
const W = (u, id) => slotOf(u.ti, id);

// ---------- part list ----------
const e = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
// filters: k = kinds, s = wardrobe slot, t = tier predicate (u => bool), for Footman/Archer/captain
// upgrade tiers so each purchase changes the model, not just the stats.
const K = (...ks) => new Set(ks), S = (id, ...v) => ({ i: SLOT_IX[id], v: new Set(v) }); // (S: shown only for these picks of a wardrobe slot)
// a captain's crest colour: the one their player picked (unlocked by rank); computer captains wear gold
const CREST_C = CRESTS.map(c => new THREE.Color(c.hex));
// A footman with his shield up against your captain (he'll block whatever you swing at his front):
// the shield's rim and boss go bright and its face lightens, so you can read the fight at a glance.
const SH_GLINT = new THREE.Color(0xfff0b8), SH_TMP = new THREE.Color(), SH_WHITE = new THREE.Color(0xffffff);
const guarding = u => !u.leader && u.kind === 'foot' && u.blockT > 0 && G.player && !G.player.dead && Math.hypot(u.x - G.player.x, u.z - G.player.z) < 6;
const shFace = f => u => guarding(u) ? SH_TMP.copy(f(u)).lerp(SH_WHITE, .32) : f(u);
const shRim = f => u => guarding(u) ? SH_GLINT : f(u);
const emCol = u => u.leader ? crestCol(u) : C.linen;
const crestCol = u => CREST_C[(G.crests && G.crests[u.ti]) || 0] || CREST_C[0];
const MELEE = K('foot', 'captain'), HELMED = K('foot', 'captain');
// the earned pieces (core/look.js: Gilded galea, Headsman hood, Black steel, Ermine cape)
const GILT = new THREE.Color(0xe0b040), IRON = new THREE.Color(0x3a3c42), BURNISHED = new THREE.Color(0x8a7664), HOOD = new THREE.Color(0x1d1b1a), ERMINE = new THREE.Color(0xf2efe6);
const DENT = new THREE.Color(0x24211e), PELT = new THREE.Color(0x7a6c5e), SILVER = new THREE.Color(0xe3e7ee), LEAF = new THREE.Color(0x5f8f3a), NIGHT = new THREE.Color(0x14120f);
const armed = u => u.tier >= 1; // Footman/captain Arms upgrade: spear + javelin
const armored = u => u.tier >= 2; // Footman/captain Armor upgrade: extra plate
// what's in the weapon hand: a player captain shows the weapon they picked; everyone else by tier
const spearOut = u => u.weapon ? u.weapon !== 'sword' : (u.tier >= 1 && !u.auto) || spearman(u); // (C3a: his champion's spearmen)
const trained = u => u.tier >= 1, marksman = u => u.tier >= 2; // Archer tiers
// (a neutral soldier of the mountain's garrisons and camps, M1: grey steel instead of a team colour)
const NEUT = col(NEUTRAL.hex), NEUT_DARK = col(NEUTRAL.hex).multiplyScalar(.62);
const team = u => u.neutral ? NEUT : C.team[colorOf(u.ti)], dark = u => u.neutral ? NEUT_DARK : C.dark[colorOf(u.ti)];
const PARTS = [
  { bone: 'root', geo: 'shadow', mat: 'shadow', m: e(0, .03, 0, -Math.PI / 2), when: 'blob' },
  { bone: 'root', geo: 'ringMe', mat: 'ringMe', m: e(0, .05, 0, -Math.PI / 2), when: 'me' },
  { bone: 'root', geo: 'ring', mat: 'ringAlly', m: e(0, .05, 0, -Math.PI / 2), when: 'ally' },
  ...[0, 1, 2, 3].map(c => ({ bone: 'root', geo: 'ring', mat: 'ringC' + c, m: e(0, .05, 0, -Math.PI / 2), when: 'c' + c })),
  // legs and feet
  { bone: 'legL', geo: 'leg', mat: 'plain', m: e(0, -.35, 0), col: dark },
  { bone: 'legR', geo: 'leg', mat: 'plain', m: e(0, -.35, 0), col: dark },
  { bone: 'legL', geo: 'boot', mat: 'plain', m: e(0, -.68, .05), col: () => C.leather },
  { bone: 'legR', geo: 'boot', mat: 'plain', m: e(0, -.68, .05), col: () => C.leather },
  { bone: 'legL', geo: 'greave', mat: 'metal', m: e(0, -.46, 0), s: S('armour', 1), k: HELMED, col: () => C.bronze },
  { bone: 'legR', geo: 'greave', mat: 'metal', m: e(0, -.46, 0), s: S('armour', 1), k: HELMED, col: () => C.bronze },
  // body
  { bone: 'body', geo: 'torso', mat: 'metal', m: e(0, 1.08, 0), s: S('armour', 0), k: HELMED, col: () => C.steel },
  { bone: 'body', geo: 'torso', mat: 'metal', m: e(0, 1.08, 0), s: S('armour', 3), k: HELMED, col: () => IRON },
  { bone: 'legL', geo: 'greave', mat: 'metal', m: e(0, -.46, 0), s: S('armour', 3), k: HELMED, col: () => IRON },
  { bone: 'legR', geo: 'greave', mat: 'metal', m: e(0, -.46, 0), s: S('armour', 3), k: HELMED, col: () => IRON },
  { bone: 'body', geo: 'torso', mat: 'metal', m: e(0, 1.08, 0), s: S('armour', 1), k: K('captain'), col: () => C.bronze },
  { bone: 'body', geo: 'torso', mat: 'plain', m: e(0, 1.08, 0), s: S('armour', 1), k: K('foot', 'spear'), col: () => C.linen },
  { bone: 'body', geo: 'torso', mat: 'metal', m: e(0, 1.08, 0), s: S('armour', 2), k: MELEE, col: () => BURNISHED }, // (C2: Burnished iron, once Leather & fur)
  { bone: 'legL', geo: 'greave', mat: 'metal', m: e(0, -.46, 0), s: S('armour', 2), k: HELMED, col: () => BURNISHED },
  { bone: 'legR', geo: 'greave', mat: 'metal', m: e(0, -.46, 0), s: S('armour', 2), k: HELMED, col: () => BURNISHED },
  { bone: 'body', geo: 'torso', mat: 'plain', m: e(0, 1.08, 0), k: K('arch'), col: dark },
  { bone: 'body', geo: 'skirt', mat: 'plain', m: e(0, .64, 0), s: S('armour', 0, 1, 3), col: team },
  { bone: 'body', geo: 'belt', mat: 'plain', m: e(0, .78, 0), col: () => C.leather },
  { bone: 'body', geo: 'head', mat: 'plain', m: e(0, 1.78, 0), col: skinOf },
  ...EXPRS.map(k => ({ bone: 'body', geo: 'face', mat: 'face_' + k, m: e(0, 1.73, .39), t: u => exprOf(u) === k })),
  // archers (every faction)
  { bone: 'body', geo: 'hood', mat: 'plain', m: e(0, 1.82, -.02), k: K('arch'), s: S('helm', 0, 2, 3, 5, 6, 8, 10, 11, 12), col: team },
  { bone: 'body', geo: 'hood', mat: 'plain', m: e(0, 1.82, -.02), s: S('helm', 4), col: () => HOOD },
  { bone: 'body', geo: 'helm', mat: 'plain', m: e(0, 1.9, 0, 0, 0, 0, .8, .7, .8), k: K('arch'), s: S('helm', 1), col: () => C.leather },
  { bone: 'body', geo: 'brim', mat: 'plain', m: e(0, 1.98, 0), k: K('arch'), s: S('helm', 1), col: team },
  { bone: 'body', geo: 'quiver', mat: 'plain', m: e(.2, 1.25, -.42, 0, 0, .4), k: K('arch'), col: () => C.leather },
  // Roman galea
  { bone: 'body', geo: 'helm', mat: 'metal', m: e(0, 1.86, 0), s: S('helm', 0, 10), k: HELMED, col: () => C.steel },
  { bone: 'body', geo: 'helm', mat: 'metal', m: e(0, 1.86, 0), s: S('helm', 3), k: HELMED, col: () => GILT },
  { bone: 'body', geo: 'cheek', mat: 'metal', m: e(.34, 1.64, .12, 0, 0, .12), s: S('helm', 0, 10), k: HELMED, col: () => C.steel },
  { bone: 'body', geo: 'cheek', mat: 'metal', m: e(.34, 1.64, .12, 0, 0, .12), s: S('helm', 3), k: HELMED, col: () => GILT },
  { bone: 'body', geo: 'cheek', mat: 'metal', m: e(-.34, 1.64, .12, 0, 0, -.12), s: S('helm', 0, 10), k: HELMED, col: () => C.steel },
  { bone: 'body', geo: 'cheek', mat: 'metal', m: e(-.34, 1.64, .12, 0, 0, -.12), s: S('helm', 3), k: HELMED, col: () => GILT },
  { bone: 'body', geo: 'crest', mat: 'plain', m: e(0, 2.36, 0), s: S('helm', 0), k: K('foot'), t: u => !armed(u), col: team },
  { bone: 'body', geo: 'crest', mat: 'plain', m: e(0, 2.36, 0), s: S('helm', 3), k: K('foot'), t: u => !armed(u), col: team },
  { bone: 'body', geo: 'knob', mat: 'metal', m: e(0, 2.3, 0), s: S('helm', 0), k: K('foot'), t: armed, col: () => C.bronze },
  { bone: 'body', geo: 'knob', mat: 'metal', m: e(0, 2.3, 0), s: S('helm', 3), k: K('foot'), t: armed, col: () => GILT },
  { bone: 'body', geo: 'crest', mat: 'plain', m: e(0, 2.36, 0, 0, Math.PI / 2, 0, 1.3, 1.5, 1.25), s: S('helm', 0), k: K('captain'), col: crestCol },
  { bone: 'body', geo: 'crest', mat: 'plain', m: e(0, 2.36, 0, 0, Math.PI / 2, 0, 1.3, 1.5, 1.25), s: S('helm', 3), k: K('captain'), col: crestCol },
  // Greek Corinthian helmet with a tall horsehair crest
  { bone: 'body', geo: 'corinth', mat: 'metal', m: e(0, 1.8, 0), s: S('helm', 1), k: HELMED, col: () => C.bronze },
  { bone: 'body', geo: 'nose', mat: 'metal', m: e(0, 1.74, .45), s: S('helm', 1), k: HELMED, col: () => C.bronze },
  { bone: 'body', geo: 'cheek', mat: 'metal', m: e(.33, 1.62, .18, 0, 0, .1), s: S('helm', 1), k: HELMED, col: () => C.bronze },
  { bone: 'body', geo: 'cheek', mat: 'metal', m: e(-.33, 1.62, .18, 0, 0, -.1), s: S('helm', 1), k: HELMED, col: () => C.bronze },
  { bone: 'body', geo: 'crest', mat: 'plain', m: e(0, 2.4, -.04, 0, 0, 0, 1.3, 1.6, 1.3), s: S('helm', 1), k: K('foot', 'spear'), col: team },
  { bone: 'body', geo: 'crest', mat: 'plain', m: e(0, 2.42, -.04, 0, 0, 0, 1.45, 1.7, 1.35), s: S('helm', 1), k: K('captain'), col: crestCol },
  // Nasal helm: a steel cone with a nose guard. Leather cap: a plain stitched dome.
  { bone: 'body', geo: 'cone', mat: 'metal', m: e(0, 2.2, 0, 0, 0, 0, 1, .9, 1), s: S('helm', 5), k: HELMED, col: () => C.steel },
  { bone: 'body', geo: 'nose', mat: 'metal', m: e(0, 1.76, .43), s: S('helm', 5), k: HELMED, col: () => C.steel },
  { bone: 'body', geo: 'knob', mat: 'metal', m: e(0, 2.55, 0), s: S('helm', 5), k: HELMED, col: () => C.bronze },
  { bone: 'body', geo: 'helm', mat: 'plain', m: e(0, 1.86, 0, 0, 0, 0, .96, .8, .96), s: S('helm', 6), k: HELMED, col: () => C.leather },
  { bone: 'body', geo: 'brim', mat: 'plain', m: e(0, 1.9, 0, 0, 0, 0, .8, 1, .8), s: S('helm', 6), k: HELMED, col: () => C.leather },
  // Wolf pelt: a grey hood with ears and a muzzle over the brow
  { bone: 'body', geo: 'hood', mat: 'plain', m: e(0, 1.84, -.02, 0, 0, 0, 1.04, 1.02, 1.04), s: S('helm', 7), col: () => PELT },
  { bone: 'body', geo: 'tip', mat: 'plain', m: e(.22, 2.26, -.04, 0, 0, -.3, .9, .9, .9), s: S('helm', 7), col: () => PELT },
  { bone: 'body', geo: 'tip', mat: 'plain', m: e(-.22, 2.26, -.04, 0, 0, .3, .9, .9, .9), s: S('helm', 7), col: () => PELT },
  { bone: 'body', geo: 'nose', mat: 'plain', m: e(0, 2.02, .4, 1.25), s: S('helm', 7), col: () => PELT },
  // Warden's great helm: a flat-topped steel bucket, an eye slit and a bar down the face
  { bone: 'body', geo: 'greathelm', mat: 'metal', m: e(0, 1.92, 0), s: S('helm', 8), k: HELMED, col: () => C.steel },
  { bone: 'body', geo: 'slit', mat: 'plain', m: e(0, 1.95, .44), s: S('helm', 8), k: HELMED, col: () => NIGHT },
  { bone: 'body', geo: 'bar', mat: 'metal', m: e(0, 1.82, .45), s: S('helm', 8), k: HELMED, col: () => C.bronze },
  // Laurel wreath: a gold-green ring on a bare head
  { bone: 'body', geo: 'laurel', mat: 'plain', m: e(0, 1.96, -.02, Math.PI / 2), s: S('helm', 9), col: () => LEAF },
  { bone: 'body', geo: 'knob', mat: 'metal', m: e(0, 1.98, .42), s: S('helm', 9), col: () => GILT },
  // Plumed galea: the steel galea (rows above), a tall plume in the army's colour
  { bone: 'body', geo: 'plume', mat: 'plain', m: e(0, 2.52, -.08, -.35), s: S('helm', 10), k: K('foot'), col: team },
  { bone: 'body', geo: 'plume', mat: 'plain', m: e(0, 2.52, -.08, -.35, 0, 0, 1.2, 1.15, 1.2), s: S('helm', 10), k: K('captain'), col: crestCol },
  // Winged helm: a silver helm with swept wings
  { bone: 'body', geo: 'helm', mat: 'metal', m: e(0, 1.86, 0), s: S('helm', 11), k: HELMED, col: () => SILVER },
  { bone: 'body', geo: 'cheek', mat: 'metal', m: e(.34, 1.64, .12, 0, 0, .12), s: S('helm', 11), k: HELMED, col: () => SILVER },
  { bone: 'body', geo: 'cheek', mat: 'metal', m: e(-.34, 1.64, .12, 0, 0, -.12), s: S('helm', 11), k: HELMED, col: () => SILVER },
  { bone: 'body', geo: 'wing', mat: 'metal', m: e(.5, 2.1, -.02, 0, 0, .55), s: S('helm', 11), k: HELMED, col: () => ERMINE },
  { bone: 'body', geo: 'wing', mat: 'metal', m: e(-.5, 2.1, -.02, 0, 0, -.55), s: S('helm', 11), k: HELMED, col: () => ERMINE },
  // Black visor helm: dark steel with a closed visor
  { bone: 'body', geo: 'helm', mat: 'metal', m: e(0, 1.86, 0), s: S('helm', 12), k: HELMED, col: () => IRON },
  { bone: 'body', geo: 'visor', mat: 'metal', m: e(0, 1.8, .38), s: S('helm', 12), k: HELMED, col: () => IRON },
  { bone: 'body', geo: 'slit', mat: 'plain', m: e(0, 1.82, .445), s: S('helm', 12), k: HELMED, col: () => NIGHT },
  { bone: 'body', geo: 'cheek', mat: 'metal', m: e(.34, 1.64, .12, 0, 0, .12), s: S('helm', 12), k: HELMED, col: () => IRON },
  { bone: 'body', geo: 'cheek', mat: 'metal', m: e(-.34, 1.64, .12, 0, 0, -.12), s: S('helm', 12), k: HELMED, col: () => IRON },
  // the wear of a fight: dents in metal helmets and armour, cracks across the shield, as he's hurt
  { bone: 'body', geo: 'dent', mat: 'plain', m: e(.17, 1.22, .42, 0, .35, 0), s: S('armour', 0, 1, 3), k: HELMED, t: u => u.hp < u.max * .66, col: () => DENT },
  { bone: 'body', geo: 'dent', mat: 'plain', m: e(-.2, .98, .41, 0, -.4, 0), s: S('armour', 0, 1, 3), k: HELMED, t: u => u.hp < u.max * .4, col: () => DENT },
  { bone: 'body', geo: 'dent', mat: 'plain', m: e(.3, 2.0, .24, 0, .9, 0), s: S('helm', 0, 1, 3, 5, 10, 11, 12), k: HELMED, t: u => u.hp < u.max * .5, col: () => DENT },
  { bone: 'shield', geo: 'crack', mat: 'plain', m: e(.1, .06, .07, 0, 0, .5), s: S('shield', 0), k: MELEE, t: u => u.hp < u.max * .5, col: () => DENT },
  { bone: 'shield', geo: 'crack', mat: 'plain', m: e(-.12, -.14, .07, 0, 0, -.8, 1, .7, 1), s: S('shield', 0), k: MELEE, t: u => u.hp < u.max * .3, col: () => DENT },
  { bone: 'shield', geo: 'crack', mat: 'plain', m: e(.12, .08, .19, 0, 0, .5), s: S('shield', 1), k: MELEE, t: u => u.hp < u.max * .5, col: () => DENT },
  { bone: 'shield', geo: 'crack', mat: 'plain', m: e(-.13, -.12, .19, 0, 0, -.8, 1, .7, 1), s: S('shield', 1), k: MELEE, t: u => u.hp < u.max * .3, col: () => DENT },
  { bone: 'shield', geo: 'crack', mat: 'plain', m: e(.12, .08, .08, 0, 0, .5), s: S('shield', 2), k: MELEE, t: u => u.hp < u.max * .5, col: () => DENT },
  { bone: 'shield', geo: 'crack', mat: 'plain', m: e(-.13, -.12, .08, 0, 0, -.8, 1, .7, 1), s: S('shield', 2), k: MELEE, t: u => u.hp < u.max * .3, col: () => DENT },
  // barbarians: hair, beards, a gold circlet and fur mantle for the chief
  { bone: 'body', geo: 'hair', mat: 'plain', m: e(0, 1.82, -.03), s: S('helm', 2), k: HELMED, col: hairOf },
  { bone: 'body', geo: 'beard', mat: 'plain', m: e(0, 1.55, .3, .15), s: S('helm', 2), k: K('foot'), col: hairOf },
  { bone: 'body', geo: 'beard', mat: 'plain', m: e(0, 1.55, .3, .15), s: S('face', 1), k: K('captain'), col: hairOf },
  { bone: 'body', geo: 'beard', mat: 'plain', m: e(0, 1.48, .3, .2, 0, 0, 1.25, 1.6, 1.15), s: S('face', 2), k: K('captain'), col: hairOf },
  { bone: 'body', geo: 'circlet', mat: 'metal', m: e(0, 1.92, 0, Math.PI / 2), s: S('helm', 2), k: K('captain'), col: crestCol },
  { bone: 'body', geo: 'mantle', mat: 'plain', m: e(0, 1.44, 0), s: S('cape', 2), k: K('captain'), col: () => C.fur },
  { bone: 'body', geo: 'mantle', mat: 'plain', m: e(0, 1.44, 0), s: S('cape', 3), k: K('captain'), col: () => ERMINE },
  // captain's cape
  { bone: 'body', geo: 'cape', mat: 'plain2', m: e(0, 1.02, -.44, .12), s: S('cape', 0, 2, 3), k: K('captain'), col: team },
  { bone: 'body', geo: 'cape', mat: 'plain2', m: e(0, 1.22, -.42, .2, 0, 0, 1.05, .62, 1), s: S('cape', 1), k: K('captain'), col: team },
  // arms
  { bone: 'sArm', geo: 'arm', mat: 'plain', m: e(0, -.22, 0), col: skinOf },
  { bone: 'wArm', geo: 'arm', mat: 'plain', m: e(0, -.22, 0), col: skinOf },
  { bone: 'sArm', geo: 'hand', mat: 'plain', m: e(0, -.5, .02), col: skinOf },
  { bone: 'wArm', geo: 'hand', mat: 'plain', m: e(0, -.5, .02), col: skinOf },
  // shields (on their own bone so they face forward); one raised against your captain catches the light
  { bone: 'shield', geo: 'scutum', mat: 'plain2', m: e(0, 0, 0), s: S('shield', 0), k: MELEE, col: shFace(team) },
  { bone: 'shield', geo: 'boss', mat: 'metal', m: e(0, 0, .05), s: S('shield', 0), k: MELEE, col: shRim(u => u.leader ? crestCol(u) : C.steel) },
  { bone: 'shield', geo: 'hoplon', mat: 'plain2', m: e(0, 0, 0), s: S('shield', 1), k: MELEE, col: shFace(team) },
  { bone: 'shield', geo: 'rim', mat: 'metal', m: e(0, 0, 0), s: S('shield', 1), k: MELEE, col: shRim(u => u.leader ? crestCol(u) : C.bronze) },
  { bone: 'shield', geo: 'roundShield', mat: 'plain', m: e(0, 0, 0), s: S('shield', 2), k: MELEE, col: shFace(team) },
  { bone: 'shield', geo: 'woodRim', mat: 'plain', m: e(0, 0, 0), s: S('shield', 2), k: MELEE, col: shRim(() => C.wood) },
  { bone: 'shield', geo: 'boss', mat: 'metal', m: e(0, 0, .06), s: S('shield', 2), k: MELEE, col: shRim(u => u.leader ? crestCol(u) : C.steel) },
  // the emblem on the shield face: cream for the men, the crest colour for the captain
  { bone: 'shield', geo: 'emEagle', mat: 'plain2', m: e(0, .06, 0.03, 0, 0, 0, 0.95, 0.95, 1), s2: [S('shield', 0), S('emblem', 0)], k: MELEE, col: emCol },
  { bone: 'shield', geo: 'emSun', mat: 'plain2', m: e(0, .06, 0.03, 0, 0, 0, 0.95, 0.95, 1), s2: [S('shield', 0), S('emblem', 1)], k: MELEE, col: emCol },
  { bone: 'shield', geo: 'emBolt', mat: 'plain2', m: e(0, .06, 0.03, 0, 0, 0, 0.95, 0.95, 1), s2: [S('shield', 0), S('emblem', 2)], k: MELEE, col: emCol },
  { bone: 'shield', geo: 'emEagle', mat: 'plain2', m: e(0, 0, 0.15, 0, 0, 0, 1.05, 1.05, 1), s2: [S('shield', 1), S('emblem', 0)], k: MELEE, col: emCol },
  { bone: 'shield', geo: 'emSun', mat: 'plain2', m: e(0, 0, 0.15, 0, 0, 0, 1.05, 1.05, 1), s2: [S('shield', 1), S('emblem', 1)], k: MELEE, col: emCol },
  { bone: 'shield', geo: 'emBolt', mat: 'plain2', m: e(0, 0, 0.15, 0, 0, 0, 1.05, 1.05, 1), s2: [S('shield', 1), S('emblem', 2)], k: MELEE, col: emCol },
  { bone: 'shield', geo: 'emEagle', mat: 'plain2', m: e(0, 0, 0.05, 0, 0, 0, 1.0, 1.0, 1), s2: [S('shield', 2), S('emblem', 0)], k: MELEE, col: emCol },
  { bone: 'shield', geo: 'emSun', mat: 'plain2', m: e(0, 0, 0.05, 0, 0, 0, 1.0, 1.0, 1), s2: [S('shield', 2), S('emblem', 1)], k: MELEE, col: emCol },
  { bone: 'shield', geo: 'emBolt', mat: 'plain2', m: e(0, 0, 0.05, 0, 0, 0, 1.0, 1.0, 1), s2: [S('shield', 2), S('emblem', 2)], k: MELEE, col: emCol },
  // weapons: base tier carries sword + shield; the Arms upgrade (tier 1+) swaps the sword for a
  // spear (reusing the old Spearman's shaft/tip bones) on both squad Footmen and the captain.
  { bone: 'wArm', geo: 'guard', mat: 'plain', m: e(0, -.5, .12), s: S('weapon', 0, 1), k: MELEE, col: () => C.leather },
  { bone: 'wArm', geo: 'gladius', mat: 'metal', m: e(0, -.5, .5), s: S('weapon', 0), k: MELEE, t: u => !spearOut(u), col: () => C.steel },
  { bone: 'wArm', geo: 'blade', mat: 'metal', m: e(0, -.5, .6), s: S('weapon', 1), k: MELEE, t: u => !spearOut(u), col: () => C.bronze },
  { bone: 'wArm', geo: 'haft', mat: 'plain', m: e(0, -.5, .42, Math.PI / 2), s: S('weapon', 2), k: MELEE, t: u => !spearOut(u), col: () => C.wood },
  { bone: 'wArm', geo: 'axeHead', mat: 'metal', m: e(0, -.35, .86), s: S('weapon', 2), k: MELEE, t: u => !spearOut(u), col: () => C.steel },
  { bone: 'spear', geo: 'shaft', mat: 'plain', m: e(0, 0, .6, Math.PI / 2), k: MELEE, t: spearOut, col: () => C.wood },
  { bone: 'spear', geo: 'tip', mat: 'metal', m: e(0, 0, 2.2, Math.PI / 2), k: MELEE, t: spearOut, col: u => W(u, 'weapon') === 1 ? C.bronze : C.steel },
  // the Armor upgrade (tier 2) adds a plate over each shoulder, on top of whatever's already worn
  { bone: 'sArm', geo: 'pauldron', mat: 'metal', m: e(0, .08, .02, 0, 0, .3), k: MELEE, t: armored, col: u => W(u, 'armour') === 1 ? C.bronze : C.steel },
  { bone: 'wArm', geo: 'pauldron', mat: 'metal', m: e(0, .08, .02, 0, 0, -.3), k: MELEE, t: armored, col: u => W(u, 'armour') === 1 ? C.bronze : C.steel },
  { bone: 'sArm', geo: 'bow', mat: 'plain', m: e(0, -.48, .2, 0, Math.PI / 2, Math.PI / 2), k: K('arch'), col: () => C.wood },
  // Archer tiers: Training (1+) adds a forearm guard, Marksman (2) reinforces the bow with steel
  { bone: 'wArm', geo: 'guard', mat: 'plain', m: e(0, -.5, .12), k: K('arch'), t: trained, col: () => C.leather },
  { bone: 'wArm', geo: 'guard', mat: 'metal', m: e(0, -.5, .3), k: K('arch'), t: marksman, col: () => C.steel },
];

// A bigger head (and everything worn on it) for chunkier, friendlier proportions: every body part
// above the shoulders is scaled up around the head's centre.
const HEAD_S = 1.16, HEAD_C = new THREE.Vector3(0, 1.74, 0);
const headUp = new THREE.Matrix4().makeTranslation(HEAD_C.x, HEAD_C.y, HEAD_C.z)
  .multiply(new THREE.Matrix4().makeScale(HEAD_S, HEAD_S, HEAD_S)).multiply(new THREE.Matrix4().makeTranslation(-HEAD_C.x, -HEAD_C.y, -HEAD_C.z));
for (const p of PARTS) if (p.bone === 'body' && p.m.elements[13] >= 1.5) p.m.premultiply(headUp);

// Closed, chunky shapes get an ink outline (open shells and flat planes would show their insides).
const OUTLINED = new Set(['leg', 'torso', 'skirt', 'head', 'arm', 'beard', 'roundShield', 'mantle', 'quiver', 'greave']);
MAT.outline = new THREE.MeshBasicMaterial({ color: 0x1b1512, side: THREE.BackSide });
MAT.outline.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed += normalize(normal) * .035;'); };
MAT.outline.customProgramCacheKey = () => 'soldier-outline';

// small bits that don't need to cast a shadow of their own
const TINY = new Set(['hand', 'boot', 'belt', 'cheek', 'nose', 'knob', 'guard', 'boss']);

// One InstancedMesh per (geometry, material) pair.
const batches = new Map();
for (const p of PARTS) {
  const key = p.geo + '|' + p.mat;
  let b = batches.get(key);
  if (!b) { b = { perUnit: 0, n: 0, mesh: null, geo: p.geo, mat: p.mat }; batches.set(key, b); }
  b.perUnit++; p.batch = b;
}
for (const b of batches.values()) {
  const cap = Math.max(1, b.perUnit) * MAX_UNITS;
  const m = new THREE.InstancedMesh(GEO[b.geo], MAT[b.mat], cap);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  if (TINTED.has(b.mat)) { m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); }
  m.frustumCulled = false; m.count = 0;
  m.castShadow = !NO_SHADOW.has(b.mat) && !TINY.has(b.geo); m.receiveShadow = !NO_SHADOW.has(b.mat);
  if (b.mat === 'shadow' || b.mat.startsWith('ring')) m.renderOrder = b.mat === 'ringMe' ? 4 : 1; // (READ1: yours over the crowd)
  scene.add(m); b.mesh = m;
  // a thin dark outline: the same instances drawn again, puffed out a touch, back faces only
  if (OUTLINED.has(b.geo)) {
    const o = new THREE.InstancedMesh(GEO[b.geo], MAT.outline, cap);
    o.instanceMatrix = m.instanceMatrix; o.frustumCulled = false; o.count = 0; o.castShadow = o.receiveShadow = false;
    scene.add(o); b.outline = o;
  }
}
// ---------- helmets that pop off and go bouncing across the field ----------
const HELM_GEOS = new Set(['helm', 'corinth', 'crest', 'cheek', 'nose', 'knob', 'circlet']);
const PROP_MAX = 36, props = [];
const propMesh = {};
for (const g of ['helm', 'corinth', 'circlet']) {
  const m = new THREE.InstancedMesh(GEO[g], MAT.metal, PROP_MAX);
  m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(PROP_MAX * 3), 3); m.count = 0; m.castShadow = true; m.frustumCulled = false;
  scene.add(m); propMesh[g] = m;
}
function popHelmet(u) {
  const hm = W(u, 'helm'), s = u.kind === 'captain' ? 1.18 : 1;
  const geo = hm === 0 || hm === 3 ? 'helm' : hm === 1 ? 'corinth' : hm === 2 && u.kind === 'captain' ? 'circlet' : null;
  if (!geo) { u.helmOff = false; return; } // wild-haired footmen fight bareheaded anyway
  if (props.length >= PROP_MAX) props.shift();
  if (nearCam(u, 16)) { bus.emit('sfx', { name: 'ding', x: u.x, z: u.z }); }
  const R = (lo, hi) => lo + Math.random() * (hi - lo);
  props.push({ geo, s, col: hm === 3 ? GILT : geo === 'helm' ? C.steel : geo === 'corinth' ? C.bronze : crestCol(u),
    x: u.x, y: u.y + 1.9 * s, z: u.z, vx: u.vx * .6 + R(-2, 2), vy: R(6, 9) + Math.max(0, u.vy) * .4, vz: u.vz * .6 + R(-2, 2),
    rx: 0, ry: 0, rz: 0, wx: R(-12, 12), wy: R(-8, 8), wz: R(-12, 12), t: 0, clank: 0 });
  // a little clink the moment it flies off; a lighter one on each bounce (handled below)
}
const pm = new THREE.Matrix4(), pq = new THREE.Quaternion(), pe = new THREE.Euler(), pv = new THREE.Vector3(), ps = new THREE.Vector3();
function drawProps(dt) {
  const n = { helm: 0, corinth: 0, circlet: 0 };
  for (let i = props.length - 1; i >= 0; i--) {
    const p = props[i]; p.t += dt;
    if (p.t > 14) { props.splice(i, 1); continue; }
    const gy = groundY(p.x, p.z) + .18 * p.s;
    p.vy -= 20 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.y < gy) {
      p.y = gy;
      if (p.vy < -2.5) { p.vy = -p.vy * .42; p.wx *= .6; p.wz *= .6; if (p.clank < 3) { p.clank++; bus.emit('sfx', { name: 'helmClank', x: p.x, z: p.z }); } }
      else { p.vy = 0; p.rx += (Math.round(p.rx / Math.PI) * Math.PI - p.rx) * Math.min(1, dt * 6); p.rz += (0 - p.rz) * Math.min(1, dt * 6); p.wx = p.wz = 0; }
      const f = Math.pow(.08, dt); p.vx *= f; p.vz *= f; p.wy *= f;
    }
    p.rx += p.wx * dt; p.ry += p.wy * dt; p.rz += p.wz * dt;
    const sink = p.t > 11 ? (p.t - 11) * .25 : 0;
    pe.set(p.rx, p.ry, p.rz); pq.setFromEuler(pe);
    pm.compose(pv.set(p.x, p.y - sink, p.z), pq, ps.set(p.s, p.s, p.s));
    const m = propMesh[p.geo], k = n[p.geo]++;
    m.setMatrixAt(k, pm); m.setColorAt(k, p.col);
  }
  for (const g in propMesh) { const m = propMesh[g]; m.count = n[g]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
}
export function clearProps() { props.length = 0; for (const g in propMesh) propMesh[g].count = 0; }

export const drawCalls = () => [...batches.values()].filter(b => b.mesh.count > 0).length;

// ---------- the comic layer on big moments near your captain ----------
let powCd = 0;
const nearCam = (u, r) => { const t = camTarget(); return !!t && Math.hypot(u.x - t.x, u.z - t.z) < r; };
const pick = a => a[(Math.random() * a.length) | 0];

// ---------- per-unit animation state ----------
const anim = new WeakMap();
if (import.meta.env.DEV) window.__anim = anim; // (dev: tests read poses)
function exprOf(u) { const a = anim.get(u); return (a && a.expr) || 'normal'; }
export function stateOf(u) {
  let a = anim.get(u);
  if (!a) {
    a = { walk: Math.random() * 6, bodyY: 0, bodyRX: 0, bodyRZ: 0, yaw: 0, lift: 0, sink: 0, legL: [0, 0, 0], legR: [0, 0, 0], sArmX: 0, sArmPX: .5, wArmX: 0, wArmZ: 0, spearRX: 0, spearZ: 0, block: 0, over: 0, rag: null };
    anim.set(u, a);
  }
  return a;
}
export const ringFor = u => {
  if (u.kind !== 'captain' || u.demo) return null; // (HOME2: no battle ring on the home stage)
  if (u.ti === G.myTi) return 'me';
  if (u.ti < ARMIES) return 'c' + colorOf(u.ti); // (CAM1: every champion, in his faction's colour; CAM2: both cameras)
  if (!isFfa() && !isEnemyTi(u.ti, G.myTi)) return 'ally';
  return null;
};

// (F6) a jolt to a man's springs from outside the hit he took: the attacker rocked back off a shield, two captains
// thrown apart as their blades meet. from: the direction (world angle) it came from; power: about 4 to 9.
export function reel(u, from, power) {
  if (!u || u.dead) return; const a = stateOf(u);
  a.stagV = (a.stagV || 0) - Math.cos(from - u.face) * power; a.stagRV = (a.stagRV || 0) - Math.sin(from - u.face) * power * .8;
}
// Ragdoll-style death: the body is knocked over with a spring and a bounce, spins off the hit,
// and arms and legs flop to loose, random angles.
function ragdoll(u, a, dt) {
  let r = a.rag;
  if (!r) {
    const R = (lo, hi) => lo + Math.random() * (hi - lo), dir = u.fallDir || 1;
    r = a.rag = { dir, pitch: a.bodyRX, pv: -dir * R(3, 6), roll: 0, rollT: R(-.4, .4), spin: R(-4, 4),
      arms: [R(-3, -.3), R(-3, -.3), R(-1.3, -.2)], legs: [R(-.7, .7), R(-.7, .7), R(.05, .5)],
      // launched: tumble head over heels (sometimes sideways too), limbs windmilling
      flip: u.launch ? dir * R(9, 15) : 0, twirl: u.launch ? R(-8, 8) : 0, cart: u.launch && Math.random() < .35 ? R(8, 12) * (Math.random() < .5 ? -1 : 1) : 0, fl: 0 };
    // helmets come off on the big ones (and occasionally on an ordinary fall)
    if (u.kind !== 'arch' && (u.launch ? Math.random() < .8 : Math.random() < .12)) { u.helmOff = true; popHelmet(u); }
  }
  const air = u.y - groundY(u.x, u.z) > .25;
  if (r.flip || r.cart) {
    if (air && u.deadT < 3) { // mid-air: spin freely and flail
      r.pitch += r.flip * dt; r.roll += r.cart * dt; a.yaw += r.twirl * dt; r.fl += dt * 22;
      a.sArmX = -1.6 + Math.sin(r.fl) * 1.4; a.wArmX = -1.6 + Math.sin(r.fl + 2) * 1.4; a.wArmZ = Math.sin(r.fl * .7) * .8;
      a.legL[0] = Math.sin(r.fl + 1) * .9; a.legR[0] = Math.sin(r.fl + 3.5) * .9; a.legL[2] = .3; a.legR[2] = -.3;
      a.bodyY = 0; a.bodyRX = r.pitch; a.bodyRZ = r.roll; a.lift = .5; a.sink = 0;
      return;
    }
    // down: settle flat on whichever side is nearest, then lie there like everyone else
    const TAU = Math.PI * 2, norm = x => ((x % TAU) + TAU + Math.PI) % TAU - Math.PI;
    r.pitch = norm(r.pitch); r.dir = r.pitch > 0 ? -1 : 1; r.roll = norm(r.roll) * .3; r.rollT = 0;
    r.pv = 0; r.flip = r.cart = 0; r.spin = r.twirl * .3;
  }
  const P = -r.dir * Math.PI / 2 * .97;
  r.pv += ((P - r.pitch) * 70 - r.pv * 6) * dt; r.pitch += r.pv * dt;
  if (Math.abs(r.pitch) > Math.PI / 2 * 1.02) { r.pitch = Math.sign(r.pitch) * Math.PI / 2 * 1.02; r.pv *= -.35; }
  r.spin *= Math.exp(-dt * 2.5); a.yaw += r.spin * dt;
  r.roll += (r.rollT - r.roll) * Math.min(1, dt * 5);
  const k = Math.min(1, dt * 9);
  a.sArmX += (r.arms[0] - a.sArmX) * k; a.wArmX += (r.arms[1] - a.wArmX) * k; a.wArmZ += (r.arms[2] - a.wArmZ) * k;
  a.legL[0] += (r.legs[0] - a.legL[0]) * k; a.legR[0] += (r.legs[1] - a.legR[0]) * k;
  a.legL[2] += (r.legs[2] - a.legL[2]) * k; a.legR[2] += (-r.legs[2] - a.legR[2]) * k;
  a.bodyY = 0; a.bodyRX = r.pitch; a.bodyRZ = r.roll; a.block += (0 - a.block) * k;
  a.lift = .3 * Math.min(1, Math.abs(r.pitch) / 1.4);
  a.sink = u.deadT > 10 ? Math.min(1.5, (u.deadT - 10) * .4) : 0;
}

// Swing timing as one "phase" p: 0 at rest, +1 fully wound back, -1 at the end of the follow-through.
// Wind-up eases back (anticipation), the strike snaps through fast, the follow-through holds a beat,
// then the arm recovers. The wind-up is short on purpose: the captain's blow lands at t ≈ .32, so
// the blade is sweeping through right as the hit registers (computer soldiers land a touch later).
const ease = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
function swingPhase(t) {
  if (t < .18) return ease(t / .18);
  if (t < .34) return 1 - 2 * ease((t - .18) / .16);
  if (t < .62) return -1;
  return -1 + ease((t - .62) / .38);
}
const near = (x, to, k) => x + (to - x) * k;

// Advances one soldier's pose (walk, swing, block, brace, aim, ride, stagger, landing).
// the arc a sword blow takes: its combo stroke, or in a duel the side he swung from
// (from his weapon side: a forehand, from the other: a backhand, neither: overhead)
const SIDE_ARC = { '1': 1, '-1': 0, '0': 2 }; // (his weapon arm is on his left of the line as sideToward reckons it, so -1 is a forehand)
function swingArc(u, kind) {
  if (u.duelId && u.sideT != null && u.swingSide != null && G.T - u.sideT < .7 && kind < 3) return SIDE_ARC[u.swingSide];
  return kind;
}
function pose(u, dt) {
  const a = stateOf(u);
  if (u.dead) { a.bodyRY = 0; a.expr = 'dead'; a.dizzy = 0; ragdoll(u, a, dt); return a; }
  a.rag = null; a.yaw = 0; a.lift = 0; a.sink = 0; a.bodyRZ = 0; a.bodyRY = 0;
  a.idle = (a.idle || 0) + dt;
  if (u.shoveAt && u.shoveAt !== a.shoveSeen) { a.shoveSeen = u.shoveAt; a.stumble = FEEL.duel.stumble; } // (F7: shoved out of a duel's ring: a stumble)
  // got hit: flash toward white and get knocked back on a spring that overshoots and settles
  if (a.hp != null && u.hp < a.hp - .5 && !(performance.now() - (a.predT || 0) < FEEL.own.pred.hold && !(a.predT = 0))) { // (FEEL4: shown already)
    const dmg = a.hp - u.hp, sev = Math.min(1, dmg / 18), blocked = u.blockT > 0 || (u.human && u.blocking);
    // (HIT4) a blocked blow is a clang, not a wound: no red; a basic of the new kind is a short blink and a small rock; a
    // special that landed on his body (bodyhit.js) says it with the body, so the red is faint; a champion's basic never
    // takes another champion's legs
    const basic = basicOn(u), look = basic && basic.look, body = !!u.hitBody && G.T - u.hitBody.t0 < .3; a.flashR = look ? look.flash : body ? 10 : 6;
    if (!blocked) a.flash = Math.min(1, Math.max(a.flash || 0, sev * (body ? .35 : 1)));
    if (!(look && !look.hold) && !body && !(u.fz > 0) && nearCam(u, FEEL.light.near)) u.fz = FEEL.light.stop[0] + (FEEL.light.stop[1] - FEEL.light.stop[0]) * sev; // (F6: every blow that lands has a beat of weight, on every phone)
    if (dmg > u.max * .3 && Math.random() < .35) a.dizzy = 1.4; // a real clout (a third of his health) leaves him seeing stars
    // which way the blow came from: he reels away from it (back from the front, sideways from a flank,
    // pitched forward from behind). The host knows; a joining phone takes the nearest enemy.
    let h = u.hitT != null && G.T - u.hitT < .4 ? u.hitAng : null;
    if (h == null) { let bd = 16, best = null; for (const o of G.units) { if (o.dead || !isEnemyTi(o.ti, u.ti)) continue; const dd = (o.x - u.x) ** 2 + (o.z - u.z) ** 2; if (dd < bd) { bd = dd; best = o; } } if (best) h = Math.atan2(best.x - u.x, best.z - u.z); }
    const fwd = h == null ? -1 : -Math.cos(h - u.face), lat = h == null ? 0 : -Math.sin(h - u.face), kick = body ? 0 : (blocked ? 2 + 3 * sev : 4 + 9 * sev) * (look ? look.reel : 1);
    a.stagV = (a.stagV || 0) + fwd * kick; a.stagRV = (a.stagRV || 0) + lat * kick * .8; a.stagYV = (a.stagYV || 0) + lat * 5 * sev; // (a kick to the springs)
    // a proper clout: he stumbles back a step, arms thrown up, and kicks up dust
    if (!blocked && dmg >= 20 && !u.mounted && !body) { if (!(u.leader && basic)) a.stumble = .4; dust(u.x, u.z); }
    if (!blocked && dmg >= 26 && powCd <= 0 && nearCam(u, 12)) {
      powCd = .55; // (the sound only: the comic words are kept for the big moments)
      if (Math.random() < .25) bus.emit('sfx', { name: 'bonk', x: u.x, z: u.z });
    }
  }
  a.hp = u.hp; if (a.flash > 0) a.flash = Math.max(0, a.flash - dt * (a.flashR || 6));
  a.stag = a.stag || 0; a.stagY = a.stagY || 0; a.stagV = a.stagV || 0; a.stagYV = a.stagYV || 0;
  a.stagV += (-a.stag * 140 - a.stagV * 13) * dt; a.stag += a.stagV * dt;
  a.stagYV += (-a.stagY * 120 - a.stagYV * 12) * dt; a.stagY += a.stagYV * dt;
  a.stagR = a.stagR || 0; a.stagRV = a.stagRV || 0; a.stagRV += (-a.stagR * 140 - a.stagRV * 13) * dt; a.stagR += a.stagRV * dt; // (the sideways reel)

  const sp = u.walkV && G.T - u.walkV.T < .15 ? u.walkV.v : Math.hypot(u.vx, u.vz), mv = Math.min(1, sp / 3);
  const t = u.swing > 0 ? 1 - u.swing / .38 : -1, P = t >= 0 ? swingPhase(t) : 0;
  // the face: stunned > just hit > yelling mid-swing > scared (captain down, or nearly dead) > normal
  if (u.stun > .3) a.dizzy = Math.max(a.dizzy || 0, u.stun + .4);
  if (a.dizzy > 0) a.dizzy -= dt;
  const L = G.teams[u.ti] && G.teams[u.ti].leader;
  a.expr = a.dizzy > 0 ? 'dizzy' : a.flash > .25 ? 'ouch' : (t >= 0 && t < .62 && u.kind !== 'arch') ? 'yell'
    : ((!u.leader && L && L.dead) || u.hp < u.max * .25) ? 'scared' : 'normal';
  if (G.T - (u.fallT ?? -9) < (u.fallL || 0) + (u.fallU || 0)) a.dizzy = 0; // (ARMY3: broken, not dizzy)
  u.seesStars = a.dizzy > 0; // the overlay draws the little stars
  const kind = u.mounted ? 0 : u.swingKind | 0;
  const spearArmed = (u.kind === 'foot' || u.kind === 'captain') && spearOut(u);
  const melee = u.kind === 'foot' || u.kind === 'captain';
  // ready stance: an enemy within a few steps and not running flat out
  const ready = melee && !u.mounted && !u.carrying && u.fd != null && u.fd < 6 && sp < 3.5;
  a.ready = near(a.ready || 0, ready ? 1 : 0, Math.min(1, dt * 6));
  const air = u.jy > .05;
  if (a.wasAir && !air) a.land = .2; // touched down: a quick crouch
  a.wasAir = air; if (a.land > 0) a.land -= dt;
  const land = a.land > 0 ? a.land / .2 : 0;

  if (u.mounted) {
    a.bodyY = 1.02 + .03 * Math.sin(a.walk * 2);
    a.legL[0] = -.9; a.legL[1] = 0; a.legL[2] = .55; a.legR[0] = -.9; a.legR[1] = 0; a.legR[2] = -.55;
    a.bodyRX = u.charge > 0 ? .32 : 0; a.bodyRY = .35 * P; // (charging: low over the horse's neck)
    a.walk += dt * sp * .9;
  } else {
    a.walk += dt * sp * 2.2;
    const sw = Math.sin(a.walk) * mv * .7;
    const wide = .13 * a.ready;
    a.legL[0] = sw; a.legL[1] = 0; a.legL[2] = wide; a.legR[0] = -sw; a.legR[1] = 0; a.legR[2] = -wide;
    a.bodyY = Math.abs(Math.cos(a.walk)) * mv * .08 + (1 - mv) * .012 * Math.sin(a.idle * 2.1) - .05 * a.ready;
    a.bodyRZ = Math.sin(a.walk) * mv * .05; // a little side-to-side roll in the stride
    a.bodyRX = u.stun > 0 ? -.2 : Math.min(.15, sp * .02) + .06 * a.ready;
    if (t >= 0 && melee) { // step into the blow: front foot forward, weight leaning through
      const into = Math.max(0, -P);
      a.legL[0] -= .45 * into; a.legR[0] += .25 * into; a.bodyRX += (kind === 2 ? .35 : .16) * into - .08 * Math.max(0, P);
      if (kind === 2) a.bodyY -= .08 * into;
    }
    if (air) { a.legL[0] = -.9; a.legR[0] = .35; a.bodyY = 0; a.bodyRX = .12; }
    if (land) { a.bodyY -= .2 * land; a.legL[0] = -.55 * land; a.legR[0] = .45 * land; a.bodyRX += .15 * land; }
  }
  a.bodyRX += a.stag; a.bodyRY += a.stagY * .5; a.bodyRZ += a.stagR;
  a.yaw = a.stagY * .3;

  let blocking = false;
  const k8 = Math.min(1, dt * 8), k12 = Math.min(1, dt * 12);
  const armSw = Math.sin(a.walk) * mv * .35; // natural arm swing while walking
  if (u.weapon === 'jav' && !u.mounted) {
    // javelin cocked back over the shoulder, body turned away; whipped forward with the whole torso
    const r = t >= 0 ? ease(Math.min(1, t / .4)) : 0;
    a.wArmX = near(a.wArmX, t >= 0 ? -2.75 + 2.4 * r : -2.6, Math.min(1, dt * (t >= 0 ? 30 : 10)));
    a.spearRX = 1.5 + .4 * r; a.spearZ = t >= 0 ? -.35 + .95 * r : -.5;
    a.bodyRY += t >= 0 ? .45 - .8 * r : .3;
    a.sArmX = near(a.sArmX, -.9 + .4 * r, k8);
  } else if (spearArmed) {
    const lowered = braced(u) || u.swing > 0 || a.ready > .5;
    a.wArmX = near(a.wArmX, lowered ? -1.45 : -.35 + armSw, Math.min(1, dt * 10));
    a.spearRX = lowered ? 1.45 : -.2;
    // pull the shaft back, then drive it forward, turning the shoulders into the thrust
    a.spearZ = t >= 0 ? (P > 0 ? -.5 * P : 1.0 * -P) : 0;
    a.bodyRY += t >= 0 ? .3 * P : 0;
    if (t >= 0) a.bodyRX += .15 * Math.max(0, -P);
    if (t >= 0 && kind === 5 && !u.mounted) { // the skewer: low and long, back leg straight, the whole body behind the point
      const into = Math.max(0, -P);
      a.spearZ = P > 0 ? -.8 * P : 1.7 * into; a.bodyRX += .3 * into; a.bodyY -= .14 * into; a.bodyRY = 0;
      a.legL[0] = -.95 * into; a.legR[0] = .75 * into; a.expr = 'yell';
    }
    a.sArmX = near(a.sArmX, -.6 - .25 * a.ready, k8);
  } else if (u.kind === 'arch') {
    a.sArmX = near(a.sArmX, u.aim ? -1.5 : -.3 - armSw, Math.min(1, dt * 10));
    a.wArmX = near(a.wArmX, u.aim ? (t >= 0 ? -1.2 : -1.5) : -.35 + armSw, k12);
    if (u.aim) a.bodyRY += .25; // side-on to draw the bow
  } else {
    if (t >= 0) {
      // each blade swings its own way: the gladius stabs short and quick, the long blade sweeps wide,
      // the axe chops down on a slant. In a duel the side he picked decides the arc.
      const wpn = u.mounted ? 1 : W(u, 'weapon') | 0, sk = swingArc(u, kind), lat = wpn === 0 ? .45 : wpn === 1 ? 1.3 : 1, turnK = wpn === 0 ? .25 : wpn === 1 ? .65 : .3;
      if (sk === 2) { // overhead: raised high behind the head, chopped straight down through
        a.wArmX = -1.55 - 1.65 * P; a.wArmZ = -.1;
      } else if (wpn === 2) { // the axe: a slanting chop, high on the wind-up
        a.wArmX = -1.55 - 1.35 * P; a.wArmZ = sk === 1 ? .35 : -.35; a.bodyRY += (sk === 1 ? -turnK : turnK) * P;
      } else if (sk === 1) { // backhand: wound across the body, swept out the other way
        a.wArmX = -1.5 - (wpn === 0 ? .5 : .9) * Math.abs(P); a.wArmZ = (.25 + .75 * P) * lat; a.bodyRY -= turnK * P;
      } else { // forehand: wound out to the side, swept across
        a.wArmX = -1.5 - (wpn === 0 ? .5 : .9) * Math.abs(P); a.wArmZ = ((u.mounted ? -.6 : -.2) - .7 * P) * lat; a.bodyRY += turnK * P;
      }
      if (wpn === 0 && sk !== 2) a.bodyRX += .18 * Math.max(0, -P); // (the gladius: weight forward into the stab)
    } else {
      const rest = -.35 + armSw * (1 - a.ready) - .5 * a.ready + .03 * Math.sin(a.idle * 2.1 + 1);
      a.wArmX = near(a.wArmX, rest, Math.min(1, dt * 10)); a.wArmZ = near(a.wArmZ, 0, Math.min(1, dt * 10));
    }
    blocking = ((u.human && u.blocking) || u.blockT > 0 || !!u.scutumUp) && !u.mounted; // (C3c: the Shield of Cassius)
    const over = u.shieldwall && u.kind === 'foot';
    a.over = near(a.over, over ? 1 : 0, k8);
    const shieldRest = u.carrying ? -.1 : -.35 - armSw * (1 - a.ready) - .45 * a.ready;
    // the shield arm counter-swings a little against the blow
    a.sArmX = near(a.sArmX, (over ? -2.9 : blocking ? -1.35 : shieldRest) + (t >= 0 && !blocking && !over ? .25 * P : 0), Math.min(1, dt * 14));
    a.sArmPX = blocking ? .28 : .5;
    if (blocking) { a.bodyY -= .05; a.bodyRX += .08; } // brace behind the shield
  }
  if (air && !u.mounted && t < 0 && u.weapon !== 'jav') a.sArmX = near(a.sArmX, -1.1, k12); // arms up on the rise
  if (t >= 0 && kind === 6 && !u.mounted) { // the shield bash: shoulder down behind the shield, driven into him
    const into = Math.max(0, -P);
    a.sArmX = near(a.sArmX, -1.4, Math.min(1, dt * 24)); a.sArmPX = .28; a.wArmX = near(a.wArmX, -.5, k12);
    a.bodyRX += .32 * into; a.bodyRY -= .55; a.legL[0] -= .55 * into; a.legR[0] += .3 * into; a.expr = 'yell';
  }
  if (a.stumble > 0) { // reeling back from a big hit: a step back, leaning away, arms thrown up
    a.stumble -= dt;
    const s = Math.sin(Math.PI * Math.max(0, a.stumble) / .4);
    if (!u.mounted) { a.legL[0] += .55 * s; a.legR[0] -= .25 * s; a.bodyRX -= .3 * s; a.bodyY -= .06 * s; }
    if (t < 0) { a.sArmX = near(a.sArmX, -1.9, k12 * s); a.wArmX = near(a.wArmX, -2.1, k12 * s); a.wArmZ = near(a.wArmZ, -.4, k12 * s); }
  }
  // a heavy blow being wound up: the weapon hauled high behind the head, leaning back on the rear foot.
  // A red "!" goes up as it starts, and the blade glints as it begins to fall: that's the moment to parry.
  const wind = u.windup > 0 && !u.mounted;
  if (wind) {
    a.wArmX = near(a.wArmX, -2.9, k12); a.wArmZ = near(a.wArmZ, -.15, k12); a.bodyRX -= .2; a.bodyY -= .05;
    a.legL[0] -= .3; a.legR[0] += .25; a.expr = 'yell';
    if (spearArmed) { a.spearRX = -.7; a.spearZ = -.5; }
    if (!a.wound) { a.wound = true; if (nearCam(u, 26)) { pow(u.x, u.y + 3.3, u.z, '!', '#ff4a3a', 1); bus.emit('sfx', { name: 'windup', x: u.x, z: u.z }); } const me = G.player; if (me && !me.dead && Math.hypot(me.x - u.x, me.z - u.z) < 5 && isEnemyTi(u.ti, me.ti)) bus.emit('fighttip', 'parry'); }
  } else a.wound = false;
  // a rider lowering his weapon to ride at someone: lance couched level, or sabre raised; a red "!" when
  // a computer rider commits to a pass at your side
  if (u.mounted && t < 0 && (u.couch || u.rideReady)) {
    if (spearArmed) { a.wArmX = near(a.wArmX, -1.5, k12); a.spearRX = 1.55; a.spearZ = .7; }
    else { a.wArmX = near(a.wArmX, -2.7, k12); a.wArmZ = near(a.wArmZ, -.5, k12); }
    a.bodyRX += .22; a.expr = 'yell';
  }
  if (u.couch && !u.human && !a.couched) { a.couched = true; const me = G.player; if (nearCam(u, 30)) { pow(u.x, u.y + 4.2, u.z, '!', '#ff4a3a', 1); bus.emit('sfx', { name: 'windup', x: u.x, z: u.z }); } if (me && !me.dead && !me.mounted && isEnemyTi(u.ti, me.ti) && Math.hypot(me.x - u.x, me.z - u.z) < 12) bus.emit('fighttip', 'rider'); }
  if (!u.couch) a.couched = false;
  if (u.glint && !a.glinted) { a.glinted = true; if (nearCam(u, 26)) { spark(u.x - Math.sin(u.face) * .3, u.y + 3, u.z - Math.cos(u.face) * .3, '#ffffff', 14); bus.emit('sfx', { name: 'glint', x: u.x, z: u.z }); } }
  if (!u.glint) a.glinted = false;
  if (!u.mounted && t < 0) {
    // the sword's held blow: raised over the shoulder, trembling; a gold flash when it's fully wound
    if (u.heavyCharge > 0) {
      a.wArmX = near(a.wArmX, -2.75 + Math.sin(a.idle * 40) * .04 * u.heavyCharge, k12); a.wArmZ = near(a.wArmZ, -.35, k12);
      a.bodyRY += .35 * u.heavyCharge; a.bodyRX -= .12 * u.heavyCharge; a.expr = 'yell';
      if (u.heavyCharge >= 1 && !a.fullFlash) { a.fullFlash = true; spark(u.x, u.y + 3, u.z, '#ffd23a', 10); }
    } else a.fullFlash = false;
    // a planted spear: crouched low behind the levelled point, feet wide
    if (u.bracing) {
      a.bodyY -= .2; a.legL[0] = -.6; a.legR[0] = .55; a.legL[2] = .22; a.legR[2] = -.22;
      a.wArmX = near(a.wArmX, -1.45, k12); a.spearRX = 1.5; a.spearZ = .3; a.bodyRX += .22; a.sArmX = near(a.sArmX, -1.2, k12);
    }
    // a javelin drawn back: cocked further, the body turning away, the longer it's held
    if (u.javDraw > 0) { a.wArmX = near(a.wArmX, -2.6 - .45 * u.javDraw, k12); a.bodyRY += .45 + .3 * u.javDraw; a.bodyRX -= .1 * u.javDraw; a.spearZ = -.5 - .3 * u.javDraw; }
  }
  // a broken army: running for home, arms flailing, faces white
  if (u.routing && !u.mounted && !u.dead) { a.expr = 'scared'; a.sArmX = -2.3 + Math.sin(a.walk * 2) * .7; a.wArmX = -2.3 + Math.sin(a.walk * 2 + 2) * .7; a.bodyRX = -.12; }
  // the rally horn: the men it reaches throw their weapons up with a roar, then go in yelling
  if (u.rallyT > 0 && !a.rallied) { a.rallied = true; a.cheerT = .9; } else if (!(u.rallyT > 0)) a.rallied = false;
  if (a.cheerT > 0 && !u.mounted) { a.cheerT -= dt; a.expr = 'yell'; a.sArmX = near(a.sArmX, -2.7, k12); a.wArmX = near(a.wArmX, -2.9, k12); a.wArmZ = 0; a.lift = Math.max(a.lift, .2 * Math.sin(Math.PI * a.cheerT / .9)); }
  else if (u.rallyT > 0) a.expr = 'yell';
  // the battle's over: winners jump about with their arms in the air, everyone else runs for it
  if (G.state === 'end' && G.endInfo && G.endInfo.w >= 0 && !u.mounted && !u.neutral) { // (neutral soldiers neither cheer nor cower)
    const ph = a.idle * 7 + (u.id % 7);
    if (G.ALLY[colorOf(u.ti)] === G.endInfo.w) {
      a.lift = Math.abs(Math.sin(ph)) * .38; a.expr = 'yell';
      a.sArmX = -2.7 + Math.sin(ph * 2) * .25; a.wArmX = -2.9 + Math.sin(ph * 2 + 1) * .3; a.wArmZ = 0; a.spearRX = -.2;
      a.legL[0] = a.legR[0] = -.3 * Math.abs(Math.sin(ph));
    } else {
      a.expr = 'scared';
      a.sArmX = -2.3 + Math.sin(a.walk * 2) * .7; a.wArmX = -2.3 + Math.sin(a.walk * 2 + 2) * .7; a.bodyRX = -.12;
    }
  }
  // an evade: leaning into it (into a pounce, away in a backstep, over to the side in a sidestep)
  if (u.evade && !u.mounted && G.T - u.evade.t < .28) {
    const k = 1 - (G.T - u.evade.t) / .28, kind = u.evade.kind;
    if (kind === 'pounce') { a.bodyRX += .45 * k; a.legL[0] = -1; a.legR[0] = .7; }
    else if (kind === 'back') { a.bodyRX -= .35 * k; a.legL[0] = .5; a.legR[0] = -.2; }
    else { const dx = Math.sin(u.face) * u.vz - Math.cos(u.face) * u.vx; a.bodyRZ += (dx > 0 ? -.4 : .4) * k; a.legL[2] += .3 * k; a.legR[2] -= .3 * k; }
  }
  // the spin (a sword combo's third blow): the whole body turns once round, blade out at arm's length
  if (t >= 0 && kind === 4 && !u.mounted && !spearArmed) {
    const r = ease(Math.min(1, Math.max(0, (t - .06) / .5)));
    a.yaw -= Math.PI * 2 * r; a.wArmX = -1.55; a.wArmZ = -1.3; a.bodyRX += .1; a.bodyY -= .06; a.legL[2] += .16; a.legR[2] -= .16; a.expr = 'yell';
  }
  // the execution: the executioner hauls his weapon high and brings it down; the beaten man kneels
  if (u.execA || u.execV) a.exT = (a.exT || 0) + dt; else { a.exT = 0; a.exGlint = false; }
  if (u.execA && !u.mounted) {
    const e = a.exT, raise = ease(Math.min(1, e / .55)), fall = e < EXEC.strikeAt - .1 ? 0 : ease(Math.min(1, (e - (EXEC.strikeAt - .1)) / .12));
    a.expr = 'yell'; a.legL[0] = -.5 + .2 * fall; a.legR[0] = .4; a.legL[2] = .14; a.legR[2] = -.14;
    if (e >= .5 && !a.exGlint) { a.exGlint = true; if (nearCam(u, 26)) { spark(u.x - Math.sin(u.face) * .2, u.y + 3.6, u.z - Math.cos(u.face) * .2, '#ffffff', 16); bus.emit('sfx', { name: 'glint', x: u.x, z: u.z }); } } // (the blade at its height catches the light)
    a.bodyRX = -.24 * raise * (1 - fall) + .55 * fall; a.bodyY -= .05 * raise + .1 * fall; a.bodyRY = 0;
    if (u.weapon === 'spear') { // run him through: drawn back level at the hip, then the whole body behind one thrust
      a.wArmX = -1.45; a.spearRX = 1.45; a.spearZ = -.85 * raise * (1 - fall) + 1.9 * fall; a.bodyRX = -.12 * raise * (1 - fall) + .5 * fall; a.bodyRY = .35 * raise * (1 - fall);
      a.legL[0] = -.25 - .7 * fall; a.legR[0] = .4 + .35 * fall; a.bodyY -= .12 * fall;
    } else if (spearArmed) { // the javelin: hefted high, point down, and driven into him where he kneels
      a.wArmX = -2.5 * (1 - fall) - 1.35 * fall; a.spearRX = 2.2; a.spearZ = -.6 + 1.5 * fall; a.sArmX = near(a.sArmX, -1.6 * (1 - fall), k12);
    }
    else { a.wArmX = (1 - fall) * (-1.2 - 1.05 * raise) + fall * .2; a.wArmZ = -.08; } // (arm raised up and forward: the blade points at the sky, then comes down through him)
  }
  if (u.execV && !u.dead) {
    const k = ease(Math.min(1, a.exT / .3));
    a.expr = 'scared'; a.sink = Math.max(a.sink || 0, .42 * k); a.dizzy = 0; u.seesStars = false;
    a.legL[0] = -1.5 * k; a.legR[0] = .25 * k; a.legL[2] = .1; a.legR[2] = -.1;
    a.bodyRX = .5 * k; a.bodyRZ = 0; a.bodyRY = 0; a.wArmX = near(a.wArmX, .15, k12); a.wArmZ = 0; a.sArmX = near(a.sArmX, .1, k12);
  }
  a.block = near(a.block, blocking ? 1 : 0, Math.min(1, dt * 16));
  return a;
}

// ---------- bones ----------
const M = { root: new THREE.Matrix4(), hips: new THREE.Matrix4(), body: new THREE.Matrix4(), legL: new THREE.Matrix4(), legR: new THREE.Matrix4(), sArm: new THREE.Matrix4(), wArm: new THREE.Matrix4(), spear: new THREE.Matrix4(), shield: new THREE.Matrix4() };
const flashC = new THREE.Color(), WHITE = new THREE.Color(FEEL.light.red[0], FEEL.light.red[1], FEEL.light.red[2]), wearC = new THREE.Color(), SOOT = new THREE.Color(0x2e2a26);
const tmp = new THREE.Matrix4(), slashM = new THREE.Matrix4(), out = new THREE.Matrix4(), eu = new THREE.Euler(), qq = new THREE.Quaternion(), vp = new THREE.Vector3(), vs = new THREE.Vector3(), tipV = new THREE.Vector3(), baseV = new THREE.Vector3();
function local(x, y, z, rx, ry, rz) { eu.set(rx, ry, rz); qq.setFromEuler(eu); return tmp.compose(vp.set(x, y, z), qq, vs.set(1, 1, 1)); }
function bones(u, a, rootOnly) {
  const s = u.kind === 'captain' || u.boss ? 1.18 : 1; // (HUD1: a buff camp's mini captain stands as tall as a captain)
  eu.set(0, u.face + a.yaw, 0); qq.setFromEuler(eu);
  M.root.compose(vp.set(u.x, u.y + a.lift - a.sink, u.z), qq, vs.set(s, s, s));
  if (rootOnly) return; // (PERF1c: a man drawn as a model needs only his shadow and ring placed)
  M.body.multiplyMatrices(M.root, local(0, a.bodyY, 0, a.bodyRX, a.bodyRY || 0, a.bodyRZ));
  // legs hang from the hips, which lean a little with the body but don't twist with the shoulders
  M.hips.multiplyMatrices(M.root, local(0, a.bodyY, 0, a.bodyRX * (u.dead ? 1 : .35), 0, a.bodyRZ));
  M.legL.multiplyMatrices(M.hips, local(-.18, .7, 0, a.legL[0], a.legL[1], a.legL[2]));
  M.legR.multiplyMatrices(M.hips, local(.18, .7, 0, a.legR[0], a.legR[1], a.legR[2]));
  M.sArm.multiplyMatrices(M.body, local(a.sArmPX, 1.3, .05, a.sArmX, 0, 0));
  M.wArm.multiplyMatrices(M.body, local(-.5, 1.3, .05, a.wArmX, 0, a.wArmZ));
  if ((u.kind === 'foot' || u.kind === 'captain') && spearOut(u)) M.spear.multiplyMatrices(M.wArm, local(0, -.48, a.spearZ, a.spearRX, 0, 0));
  if (u.kind === 'foot' || u.kind === 'captain') {
    // held at the side and turned out a little; raised to the front when blocking
    // shieldwall: the shield goes flat overhead, locking with the neighbours' shields
    const o = a.over, b = a.block * (1 - o), big = W(u, 'shield') === 1 ? .08 : 0;
    const x = .56 - .38 * b, y = 1.02 + .26 * b + big, z = .3 + .3 * b;
    M.shield.multiplyMatrices(M.body, local(x + (.08 - x) * o, y + (2.5 - y) * o, z + (.1 - z) * o, -.05 * (1 - b) * (1 - o) - Math.PI / 2 * o, .5 * (1 - b) * (1 - o), 0));
  }
}

let groundParts = null; // (SMOOTH1: the few parts of ours a man drawn as a model still needs)
// Poses and draws every soldier in the list.
// `extra`: more soldiers drawn the same way but not part of the battle (M1: the mountain's neutral garrisons and camps).
export function drawSoldiers(units, dt, extra = null) {
  for (const b of batches.values()) b.n = 0;
  const blob = !shadowsOn(), outlines = quality.cfg.outlines;
  powCd -= dt;
  let drawn = 0; paceFrame();
  if (!groundParts) groundParts = PARTS.filter(p => GROUND.has(p.geo));
  // Friendly soldiers standing between the camera and your captain step out of the picture, so
  // you can always see yourself and who you're fighting. Enemies are never hidden.
  const tg = camTarget(), cp = camera.position;
  let lx = 0, ly = 0, lz = 0, l2 = 0;
  if (tg && !tg.dead) { lx = tg.x - cp.x; ly = tg.y + 1.3 - cp.y; lz = tg.z - cp.z; l2 = lx * lx + ly * ly + lz * lz; }
  const plan = crowdPlan(extra && extra.length ? [units, extra] : [units], tg, quality.cfg.near || 26, MAX_UNITS); // (PERF1c: hidden and fogged men left out; the nearest kept)
  lists: for (const u of plan) {
    if (u.kind === 'thrower') continue; // (C2: drawn as the engine it is, render/throwers.js)
    if (l2 > 0 && u !== tg && !u.dead) {
      const a = stateOf(u);
      if (!u.neutral && !isEnemyTi(u.ti, G.myTi)) { // (neutral soldiers are never hidden: they're nobody's friends)
        const ux = u.x - cp.x, uy = u.y + 1.1 - cp.y, uz = u.z - cp.z, t = (ux * lx + uy * ly + uz * lz) / l2;
        if (t > 0 && t < .93) {
          const ex = ux - lx * t, ey = uy - ly * t, ez = uz - lz * t;
          if (ex * ex + ey * ey + ez * ez < 1.05 * 1.05) a.occT = .3; // keep hidden a moment, so it doesn't flicker
        }
      }
      if (a.occT > 0) { a.occT -= dt; continue; }
    }
    if (drawn >= MAX_UNITS) break lists;
    drawn++;
    if (!fight.seen && u.swing > 0 && !u.dead && nearCam(u, QUALITY.calmR)) markFight(); // (F14: a fight near the camera holds back the visible graphics steps)
    const held = u.fz > 0; if (held && !u.dead) u.fz -= dt; // (F6 hit-stop: the two men in a big moment hold their pose for a beat; a dead man's is counted down as he falls, core/sim.js)
    const pdt = held ? 0 : u.slowT > 0 ? dt * .25 : dt, full = isFull(u); // (a parry's two men move in slow motion)
    if (u !== tg && !inView(u)) { const s = stateOf(u), due = poseDue(u, s, pdt, PACE.poseOut); if (due >= 0 || u.dead) pose(u, due >= 0 ? due : pdt); continue; } // (SMOOTH1: outside the picture: not drawn, only kept current)
    let a = null;
    if (!full && !u.dead && heroesOn()) { a = stateOf(u); const due = poseDue(u, a, pdt, u.rest ? PACE.poseRest : PACE.pose); if (due >= 0) a = pose(u, due); } // (SMOOTH1: the light far figure needs little of his pose)
    else a = pose(u, pdt);
    const hero = (full && drawHero(u, a, held ? 0 : dt)) || drawFar(u, a); // (PERF1c: full models for the nearest few, crowd.js)
    bones(u, a, hero && !(u.swing > 0)); // (the new 3D captain, and the soldiers, archers and mounts near the camera: only their shadow and ring come from the parts below)
    if (u.mounted && u.charge > 0 && Math.random() < dt * 16) dust(u.x - Math.sin(u.face) * 1.4, u.z - Math.cos(u.face) * 1.4); // a charge kicks up a trail
    // a brief streak off the blade/spear tip while mid-swing, so a fast hit reads as motion
    const real = hero && u.swing > 0 && !u.dead && heroBlade(u, baseV, tipV); // (F17b: drawn on the clip skeleton: the swoosh is traced by his real blade)
    const blow = real && heroBlow(u); // (F17c: a captain's spear sweep leaves a ribbon from its head (as his spear streak, captains only); a poke or lunge, a straight streak)
    if (real && blow !== 'shieldBash' && blow !== 'blockIdle' && (!spearOut(u) && u.weapon !== 'jav' || blow === 'slashWide' && u.kind === 'captain') && nearCam(u, 22)) bladeTrail(u.id, baseV, tipV, u.leader ? '#fff6d8' : '#ffffff', u.leader ? 1 : .6);
    if (u.swing > 0 && !u.dead && (u.kind === 'foot' || u.kind === 'captain')) {
      if (!real) { if (spearOut(u)) tipV.set(0, 0, 2.1).applyMatrix4(M.spear); else tipV.set(0, -.4, 1.0).applyMatrix4(M.wArm); }
      trail(tipV.x, tipV.y, tipV.z, '#eef2f5');
      // the moment the blade starts through: a crescent swoosh along its path (near your captain only)
      const a = anim.get(u), st = 1 - u.swing / .38;
      if (real && a && (!spearOut(u) || blow === 'slashWide' && u.kind === 'captain')) a.slashed = true; // (his ribbon is the swoosh: no fixed crescent over it)
      const kind0 = u.mounted ? 0 : u.swingKind | 0;
      if (a && !a.slashed && kind0 === 4 && st >= .14 && !spearOut(u) && nearCam(u, 22)) { // the spin: a whole ring of steel
        a.slashed = true;
        for (let k = 0; k < 3; k++) {
          eu.set(0, u.face + k * 2.1 - 1, 0); qq.setFromEuler(eu);
          slashM.compose(vp.set(u.x, u.y + a.lift + 1.2, u.z), qq, vs.set(1, 1, 1)); slashM.multiply(tmp.makeRotationX(-.25)).multiply(tmp.makeScale(2.5, 1, 2.5));
          slash(slashM, '#fff6d8', 1);
        }
      }
      if (a && !a.slashed && u.kind === 'captain' && spearOut(u) && u.weapon === 'spear' && st >= .17 && st < .45 && nearCam(u, 22)) { // the spear: a straight streak down the thrust
        a.slashed = true;
        const sk = real ? blow === 'spearLunge' : kind0 === 5; // (the skewer, or the combo's lunge: a long one, and dust kicked up behind it)
        eu.set(0, u.face, 0); qq.setFromEuler(eu);
        if (real) slashM.compose(vp.set(baseV.x, baseV.y, baseV.z), qq, vs.set(1, 1, 1)); // (F17c: from his spear's head, at its height)
        else slashM.compose(vp.set(u.x + Math.sin(u.face) * .4, u.y + a.lift + (sk ? 1.15 : 1.35), u.z + Math.cos(u.face) * .4), qq, vs.set(1, 1, 1)); slashM.multiply(tmp.makeRotationX(-.3)).multiply(tmp.makeScale(sk ? .36 : .28, 1, sk ? 6 : 3.6));
        slash(slashM, sk ? '#ffe9a8' : '#fff6d8', sk ? 1 : .9);
        if (sk) { dust(u.x - Math.sin(u.face) * .6, u.z - Math.cos(u.face) * .6); dust(u.x, u.z); }
      }
      if (a && !a.slashed && st >= .17 && st < .4 && !spearOut(u) && u.weapon !== 'jav' && nearCam(u, 22)) {
        a.slashed = true;
        const wpn = u.mounted ? 1 : W(u, 'weapon') | 0, k0 = swingArc(u, u.mounted ? 0 : u.swingKind | 0), kind = wpn === 2 && k0 < 2 ? 2 : k0, s = u.kind === 'captain' ? 1.18 : 1, R = (u.mounted ? 2.3 : 2) * (wpn === 0 ? .8 : wpn === 1 ? 1.25 : 1);
        eu.set(0, u.face, 0); qq.setFromEuler(eu);
        slashM.compose(vp.set(u.x, u.y + a.lift + (u.mounted ? 2.2 : 1.25 + a.bodyY) * s, u.z), qq, vs.set(1, 1, 1));
        // (tilted so the follow camera, behind and above, sees the face of the arc rather than its edge)
        if (kind === 2) { slashM.multiply(tmp.makeRotationY(.6)); slashM.multiply(tmp.makeRotationZ(Math.PI / 2)); slashM.multiply(tmp.makeScale(-1, 1, 1)); } // overhead: top to bottom
        else { if (kind === 1) slashM.multiply(tmp.makeScale(-1, 1, 1)); slashM.multiply(tmp.makeRotationX(-.4)).multiply(tmp.makeRotationZ(-.2)); } // backhand: the other way round
        slashM.multiply(tmp.makeScale(R * s, 1, R * s));
        slash(slashM, u.leader ? '#fff6d8' : '#ffffff', u.leader ? 1 : .55);
      }
    }
    if (u.swing <= 0) { const a = anim.get(u); if (a) a.slashed = false; }
    const ring = ringFor(u), look = lookOf(u.ti), wear = u.kind === 'captain' || u.kind === 'foot' ? Math.min(1, Math.max(0, 1 - u.hp / u.max)) : 0; // (battered: dull, dented metal)
    for (const p of hero ? groundParts : PARTS) {
      if (p.k && !p.k.has(u.kind)) continue;
      if (p.s && !p.s.v.has(look[p.s.i])) continue;
      if (p.s2 && (!p.s2[0].v.has(look[p.s2[0].i]) || !p.s2[1].v.has(look[p.s2[1].i]))) continue;
      if (p.t && !p.t(u)) continue;
      if (u.helmOff && HELM_GEOS.has(p.geo)) continue;
      if (p.when && (p.when === 'blob' ? !blob : p.when !== ring)) continue;
      const b = p.batch, i = b.n++;
      out.multiplyMatrices(M[p.bone], p.m);
      b.mesh.setMatrixAt(i, out);
      if (p.col) { let c = p.col(u); if (wear > .15 && p.mat === 'metal') c = wearC.copy(c).lerp(SOOT, wear * .4); b.mesh.setColorAt(i, a.flash > 0 ? flashC.copy(c).lerp(WHITE, a.flash * FEEL.light.flash[1]) : c); }
    }
  }
  drawProps(dt); sweepHeroes();
  for (const b of batches.values()) {
    b.mesh.count = b.n;
    if (b.outline) b.outline.count = outlines ? b.n : 0;
    if (!b.n) continue;
    // upload only the instances in use, not the whole buffer
    const im = b.mesh.instanceMatrix; im.clearUpdateRanges(); im.addUpdateRange(0, b.n * 16); im.needsUpdate = true;
    const ic = b.mesh.instanceColor; if (ic) { ic.clearUpdateRanges(); ic.addUpdateRange(0, b.n * 3); ic.needsUpdate = true; }
  }
}
