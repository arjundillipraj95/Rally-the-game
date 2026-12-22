// SIG1: Hrolf's one horn and Sigrun's own long axe. Horn: the same size in every pose (home hold and swig, chug, belch,
// toast); held round the outside, down from its mouth; its rim at his lips in the chug on foot and on Gristle; the axe back
// in his hand after. Axe: hers about 40% longer than her swordsmen's, her hand near its end, theirs and her numbers as they
// were. Needs the dev server. node store/r_SIG1.mjs
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const battle = async id => { const p = await open(b, 851, 393, { q: `?crown2=1&champ=${id}`, quality: 'low' }); await p.click('#segMode button[data-v="crown"]'); await p.click('#goBtn'); await frames(p, 20);
  for (let k = 0; k < 20 && (await p.evaluate(() => window.__fb.G.T)) < 6; k++) await frames(p, 30);
  await p.evaluate(async () => { const { G } = window.__fb, A = await import('/src/core/sim/army.js'); for (const u of G.units) if (u !== G.player && Math.hypot(u.x - G.player.x, u.z - G.player.z) < 14) u.x += 300; if (G.player.mounted) A.dismount(G.player, false); }); await frames(p, 20); return p; };
const HORN = async () => { const { gripWorld } = await import('/src/render/rig/hands.js'), G = window.__fb.G, me = G.player || G.units.find(u => u.demo && u.kind === 'captain'), u = window.__home ? G.units.find(u => u.demo && u.kind === 'captain') : me, R = window.__live.get(u).R, V = R.mx.Head.position.constructor;
  R.root.updateMatrixWorld(true); const h = R.horn, rim = h.localToWorld(new V(-.06, 0, -.166)), tip = h.localToWorld(new V(.152, 0, .09)), g = gripWorld(R, 'R'), ax = tip.clone().sub(rim), L = ax.length();
  const lips = R.mx.Head.getWorldPosition(new V()).add(new V(0, .05, .27).applyQuaternion(R.mx.Head.getWorldQuaternion(R.root.quaternion.clone())));
  return { on: h.visible, belt: !!R.hornBelt && R.hornBelt.visible, same: R.hornBelt ? +(R.hornBelt.getWorldScale(new V()).x / h.getWorldScale(new V()).x).toFixed(2) : 0, len: +(h.scale.x).toFixed(3), down: +(g.clone().sub(rim).dot(ax) / L / L).toFixed(2), lips: +(rim.distanceTo(lips) / R.root.getWorldScale(new V()).x).toFixed(2), axe: R.bones.hand_R.children.filter(c => !c.isBone && c !== h && c.visible && !/^blade_/.test(c.name)).length }; };
const sizes = [];
{ const p = await b.newPage({ viewport: { width: 851, height: 393 } }); p.on('pageerror', e => ok(false, e.message)); await p.goto('http://127.0.0.1:8766/?fresh=1&champ=hrolf'); await p.waitForTimeout(6000); await p.evaluate(() => { window.__home = true; });
  for (const [n, at] of [['hornHold', 0], ['hornSwig', 1.2]]) { await p.evaluate(([name, at]) => { window.__homePose = { name, at }; }, [n, at]); await p.waitForTimeout(800); const m = await p.evaluate(HORN); sizes.push(m.len);
    ok(!m.belt, `home ${n}: none on his belt while it is in his hand`); ok(m.on && m.down > .12 && m.down < .6, `home ${n}: his fist round it, down from its mouth (${m.down} of its length)`); if (n === 'hornSwig') ok(m.lips < .08, `home swig: the rim at his lips (${m.lips} m, his scale)`); }
  await p.close(); }
{ const p = await battle('hrolf');
  ok(await p.evaluate(() => { const R = window.__live.get(window.__fb.G.player).R; return R.hornBelt && R.hornBelt.visible && !R.horn.visible; }), 'from the start of the battle the horn is on his belt');
  for (const seat of ['on foot', 'on Gristle']) {
    if (seat !== 'on foot') { await p.evaluate(async () => { const { G } = window.__fb, A = await import('/src/core/sim/army.js'), m = G.player, h = { id: ++G.horseN, x: m.x, z: m.z, face: 0, state: 'coming', rider: m, t: 0, spd: 0, ti: m.ti, fall: 1 }; m.posefx = null; G.horses.push(h); A.mountUp(m, h); }); await frames(p, 20); }
    for (const [n, at] of [['chug', .7], ['belch', .2], ['toast', .6]]) { await p.evaluate(([n, at]) => { const { G } = window.__fb; G.player.posefx = { name: n, t: G.T - at, until: G.T + 9 }; window.__frame(1, .001); }, [n, at]); const m = await p.evaluate(HORN); sizes.push(m.len);
      ok(m.on && !m.belt && !m.axe && m.down > .12 && m.down < .6, `${seat} ${n}: the horn in his fist, round its outside (${m.down}), the axe put away, none on his belt`); if (n === 'chug') ok(m.lips < .2, `${seat} chug: the rim at his beard, by his lips (${m.lips} m, his scale)`); }
    const back = await p.evaluate(async () => { const { G } = window.__fb; G.player.posefx = { name: 'belch', t: G.T - .5 }; window.__frame(1, .001); }).then(() => p.evaluate(HORN)); ok(!back.on && back.axe === 1 && back.belt && back.same === 1, `${seat}: his axe is back before the belch ends, the horn on his belt, its own size (${back.same}x)`); }
  ok(new Set(sizes).size === 1, `one horn, one size, everywhere (${[...new Set(sizes)].join(', ')})`); await p.close(); }
{ const p = await battle('sigrun');
  const r = await p.evaluate(async () => { const S = (await import('/src/render/heroload.js')).SRC.champShields, C = (await import('/src/config/champs.js')), pg = (await import('/src/champions/sigrun.js')), R = window.__live.get(window.__fb.G.player).R;
    const ext = o => { let a = 1e9, z = -1e9; o.updateMatrixWorld(true); o.traverse(m => { if (m.isMesh) { const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const v = P.getZ(i); a = Math.min(a, v); z = Math.max(z, v); } } }); return [a, z]; };
    const page = pg.default || pg.SIGRUN || Object.values(pg)[0]; return { long: ext(S.axe_sigrun_long), short: ext(S.axe_sigrun), stats: page.stats, look: page.look }; });
  const L = r.long[1] - r.long[0], s = r.short[1] - r.short[0]; ok(L / s > 1.35 && L / s < 1.42, `her axe ${Math.round((L / s - 1) * 100)}% longer than her men's (${L.toFixed(2)} against ${s.toFixed(2)} m)`);
  ok(-r.long[0] / L < .15, `her hand near its end (${Math.round(-r.long[0] / L * 100)}% up from the butt)`);
  ok(r.look.sword === 'axe_sigrun_long' && r.look.soldierWeapon === 'axe_sigrun' && r.stats.reach === 1.3 && r.stats.dmg === 27, 'her men keep the short axe; her reach and damage as they were'); await p.close(); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0);
