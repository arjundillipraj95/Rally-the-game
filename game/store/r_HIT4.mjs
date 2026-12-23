// HIT4 (Arjun 23 Dec): a special lands on the body (Ram folds and drives him back over .3 s, Eagle's fall puts him on a knee,
// Thunder Drop bounces him), with its freeze, clear screen, side view, ground mark, and the same damage, stun and distance;
// Titus's basics are light and land with the blade; no champion's basic ever stuns a champion (soldiers and duels as before).
// Run from game/ with the dev server freshly started.
import { chromium } from 'playwright';
import { open } from './stage.mjs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errs = [];
async function field(champ) {
  const p = await open(b, 851, 393, { q: `?crown2=1&roles=1&champ=${champ}&botchamp=titus`, quality: 'low' }); p.on('pageerror', e => errs.push(e.message));
  await p.evaluate(() => { window.__noRender = true; document.querySelector('#segMode button[data-v="crown"]').click(); document.getElementById('goBtn').click(); });
  for (let k = 0; k < 200 && (await p.evaluate(() => window.__fb.G.state)) !== 'play'; k++) await p.evaluate(() => window.__frame(8));
  await p.evaluate(async () => {
    const F = window.__fb, G = F.G, P = G.player, M = window.M = { C: await import('/src/render/camera.js'), stats: await import('/src/champions/stats.js'), S: await import('/src/core/state.js'), A: await import('/src/core/sim/abilities.js'), cap: await import('/src/core/sim/captain.js'), BH: await import('/src/render/bodyhit.js'), K: (await import('/src/config/bodyhit.js')).BODYHIT, sim: await import('/src/core/sim.js'), melee: await import('/src/core/sim/melee.js'), sol: await import('/src/render/soldiers.js'), champs: await import('/src/champions/index.js') };
    const f = G.layout.fields[0]; G.T = Math.max(G.T, 200); for (const s of G.teams) if (s) s.thinkT = 1e9; P.marchT = 0; P.x = f.x; P.z = f.z; const s = G.teams[P.ti]; s.lvl = 7; M.stats.applyChamp(P); P.hp = P.max; s.cds = {}; P.face = M.C.cam.yaw; M.face = P.face;
    const e = G.teams.findIndex((t, i) => t.active && i !== G.myTi && M.S.isEnemyTi(i, G.myTi)), u = M.u = G.teams[e].leader; for (const o of G.units) if (o !== u && o !== P && !o.neutral) { o.x += 70; o.hidden = true; }
    u.mounted = false; u.marchT = 0; u.iframeT = u.shieldT = 0; P.iframeT = P.shieldT = 0; u.max = u.hp = 5000; M.D = 4.3;
    M.pin = (D = M.D) => { u.x = P.x + Math.sin(M.face) * D; u.z = P.z + Math.cos(M.face) * D; u.vx = u.vz = 0; u.pending = null; u.cd = 9; u.stun = 0; u.face = M.face + Math.PI; u.drag = null; M.calm(); };
    M.calm = () => { u.horseCd = 99; u.summon = null; u.evadeCd = 99; u.iframeT = 0; u.duelAskT = P.duelAskT = 1e9; G.duels = []; P.duelId = u.duelId = 0; u.scutum = null; u.uwind = null; G.teams[u.ti].cds = { sp1: 99, sp2: 99, ult: 99, armyUlt: 99 }; }; // (the computer in him stays quiet: no horse, no evade, no duel, no special)
    M.stops = []; M.S.bus.on('hitstop', t => M.stops.push(t)); for (let i = 0; i < 80; i++) { M.pin(); window.__frame(1, 1000 / 60); } u.iframeT = u.shieldT = 0;
  });
  return p;
}
const special = (p, slot) => p.evaluate(async slot => {
  const F = window.__fb, G = F.G, P = G.player, M = window.M, u = M.u, st = window.__f8.live; M.pin(); M.stops.length = 0; const o = { tr: [] }, at = { x: u.x, z: u.z }, hp0 = u.hp; G.teams[P.ti].cds = {}; const own = { x: u.x, z: u.z };
  o.fired = [M.A.useAbility(P.ti, slot, at), G.state, P.dead, P.hp, G.T, P.stun]; let hit = null, T0 = 0;
  for (let i = 0; i < 260; i++) { if (!hit) { u.x = own.x; u.z = own.z; u.vx = u.vz = 0; u.cd = 9; u.pending = null; } u.cd = 9; u.foe = null; M.calm(); const was = { x: u.x, z: u.z }; window.__frame(1, 1000 / 60);
    if (!hit && u.hp < hp0) { hit = was; T0 = G.T; o.dmg = Math.round(hp0 - u.hp); o.stun = +u.stun.toFixed(2); o.pose = u.posefx && u.posefx.name; o.clear = document.body.classList.contains('hitClear'); o.stop = [...M.stops]; o.side = M.C.sideNow(); }
    if (hit) { const h = st.get(u), R = h && h.R, V = window.__f8.THREE.Vector3; let lo = 9, hip = 0; if (R && R.mx) { R.root.updateMatrixWorld(true); for (const n of ['LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase', 'LeftLeg', 'RightLeg']) lo = Math.min(lo, R.mx[n].getWorldPosition(new V()).y - u.y); hip = R.mx.Hips.getWorldPosition(new V()).y - u.y; }
      o.tr.push([+(G.T - T0).toFixed(3), +Math.hypot(u.x - hit.x, u.z - hit.z).toFixed(2), +lo.toFixed(2), +hip.toFixed(2)]); if (G.T - T0 > 1.2) break; } }
  o.clearAfter = document.body.classList.contains('hitClear'); o.stats = { ...M.BH.bodyHitStats }; const d = M.champs.champOf(P.ti)[slot]; o.def = { kb: d.kb, stun: d.stun ?? d.champStun, }; o.want = Math.round(M.stats.moveHit(P, slot, true)); return o; }, slot);
const at = (r, t) => r.tr.reduce((a, x) => Math.abs(x[0] - t) < Math.abs(a[0] - t) ? x : a);
let p = await field('titus');
{ const r = await special(p, 'sp1'); const half = at(r, .1)[1], end = at(r, .4)[1];
  ok(r.pose === 'foldBack' && r.stop.includes(.12) && !r.stop.includes(.055), `Ram: ${r.pose}, freeze ${r.stop}`);
  ok(half > .6 && half < 1.8 && Math.abs(end - 2) < .25, `driven back, not put there: ${half} m at .1 s, ${end} m at .4 s`);
  ok(Math.abs(r.dmg - r.want) <= 1 && Math.abs(r.stun - .5) < .02, `the same hit: ${r.dmg} of ${r.want}, stun ${r.stun}`);
  ok(r.clear && !r.clearAfter && Math.abs(r.side) > .3 && r.stats.marks === 1, `screen cleared and back, camera to the side (${r.side}), furrows left`);
  ok(r.tr.filter(x => x[0] < .8).every(x => x[2] > -.12 && x[2] < .22), `feet on the ground throughout (lowest ${Math.min(...r.tr.map(x => x[2]))} to ${Math.max(...r.tr.map(x => x[2]))} m)`); }
{ const r = await special(p, 'ult'), k = at(r, .2), up = at(r, 1.15);
  ok(r.pose === 'oneKnee' && r.stop.includes(.18), `Eagle's fall: ${r.pose}, freeze ${r.stop}`);
  ok(k[3] < up[3] - .28 && k[2] > -.12 && k[2] < .2, `on one knee: hips ${k[3]} m, standing ${up[3]} m, knee on the ground (${k[2]})`);
  ok(Math.abs(r.dmg - r.want) <= 1 && Math.abs(r.stun - .5) < .02, `the same hit: ${r.dmg} of ${r.want}, stun ${r.stun}`); }
// Titus's three basics on a champion
const combo = (p, who) => p.evaluate(async who => {
  const F = window.__fb, G = F.G, P = G.player, M = window.M, u = M.u, out = []; P.x = G.layout.fields[0].x; P.z = G.layout.fields[0].z; P.stun = 0; P.act = null; P.cd = 0; P.combo = 2; P.lastSwingT = -9; for (let i = 0; i < 60; i++) { M.pin(1.7); P.vx = P.vz = 0; window.__frame(1, 1000 / 60); }
  for (let n = 0; n < 3; n++) { M.stops.length = 0; for (let k = 0; k < 120 && (P.cd > 0 || P.swing > 0); k++) { M.pin(1.7); P.vx = P.vz = 0; window.__frame(1, 1000 / 60); } M.pin(1.7); if (who === 'behind') u.face = M.face; P.face = M.face; u.act = null; const hp = u.hp; M.cap.captainAttack(P); const kind = P.swingKind; let r = null;
    for (let k = 0; k < 40; k++) { M.calm(); if (!r) { u.stun = 0; if (who === 'behind') u.face = M.face; } const v0 = Math.hypot(u.vx, u.vz); window.__frame(1, 1000 / 60); const a = M.sol.stateOf(u); if (!r && u.hp < hp) { r = { kind, dmg: Math.round(hp - u.hp), stun: +Math.max(0, u.stun).toFixed(2), v: +Math.hypot(u.vx, u.vz).toFixed(1), stops: [...M.stops], T: G.T, red: 0, stumble: a.stumble > 0 }; } if (r && a.flash > .02) r.red = +(G.T - r.T).toFixed(2); }
    out.push(r); }
  return out; }, who);
{ const r = await combo(p, 'front'); ok(r.every(x => x && x.stun === 0) && r[2].kind === 6 && r[2].v > 2, `Titus's three hits: stun ${r.map(x => x.stun)}, damage ${r.map(x => x.dmg)}, the third still pushes (${r[2].v} m/s)`);
  ok(r[0].stops.length === 0 && r[1].stops.length === 0 && r[2].stops.includes(.05), `freeze: none, none, ${r[2].stops}`); ok(r[0].red <= .1 && r[1].red <= .1 && !r[2].stumble, `the red goes in ${r[0].red} s; no stagger pose on the third`);
  const q = await combo(p, 'behind'); ok(q.every(x => x && x.stun === 0) && q[0].dmg > r[0].dmg * 1.1, `from behind: harder (${q[0].dmg} against ${r[0].dmg}), no stun (${q.map(x => x.stun)})`); }
// soldiers still stagger; a duel keeps its own rules; a blocked blow has no red
const rest = await p.evaluate(async () => { const G = window.__fb.G, P = G.player, M = window.M, u = M.u, o = {};
  const man = M.sim.mkUnit(u.ti, P.x + Math.sin(M.face) * 1.6, P.z + Math.cos(M.face) * 1.6, 'foot'); man.marchT = 0; man.thinkT = 1e9; man.max = man.hp = 900; man.stun = 0; man.face = M.face + Math.PI;
  M.melee.hit(P, man, 1.5, { swing: true, third: true, kb: 1.8, stun: .45 }); o.man = +man.stun.toFixed(2);
  man.stun = 0; man.guardUp = true; man.blockT = .3; const a = M.sol.stateOf(man); window.__noRender = true; man.x = P.x + Math.sin(M.face) * 1.6; man.z = P.z + Math.cos(M.face) * 1.6; for (let k = 0; k < 20; k++) { man.vx = man.vz = 0; window.__frame(1, 1000 / 60); } a.flash = 0; man.hp -= 0; man.guardUp = true; man.stun = 0; man.face = M.face + Math.PI; const h0 = man.hp; M.melee.hit(P, man, 1, { swing: true }); let red = 0; for (let k = 0; k < 6; k++) { window.__frame(1, 1000 / 60); red = Math.max(red, a.flash || 0); } o.blocked = { lost: Math.round(h0 - man.hp), red: +red.toFixed(2) }; man.dead = true; man.x += 900;
  u.stun = 0; u.x = P.x + Math.sin(M.face) * 1.6; u.z = P.z + Math.cos(M.face) * 1.6; u.face = M.face + Math.PI; P.duelId = u.duelId = 77; M.melee.hit(P, u, 1.5, { swing: true, third: true, kb: 1.8, stun: .45, unparryable: true, bash: false }); o.duel = +u.stun.toFixed(2); P.duelId = u.duelId = 0; u.stun = 0; return o; });
ok(rest.man >= .4, `a soldier still staggers (${rest.man} s)`); ok(rest.duel >= .4, `in a duel the third hit still staggers (${rest.duel} s)`); ok(rest.blocked.lost > 0 && rest.blocked.red === 0, `a blocked blow: ${rest.blocked.lost} through the shield, no red (${rest.blocked.red})`);
await p.close(); p = await field('hrolf');
{ const r = await special(p, 'sp1'), hop = Math.max(...r.tr.filter(x => x[0] < .35).map(x => x[2])), later = r.tr.filter(x => x[0] > .38 && x[0] < .6).map(x => x[2]);
  ok(r.pose === 'hopWobble' && r.stop.includes(.12), `Thunder Drop: ${r.pose}, freeze ${r.stop}`); ok(hop > .22 && hop < .5 && Math.max(...later) < .22, `a hop of ${hop} m, then back on the ground`); ok(Math.abs(r.dmg - r.want) <= 1 && Math.abs(r.stun - .4) < .02, `the same hit: ${r.dmg} of ${r.want}, stun ${r.stun}`); }
{ const r = await combo(p, 'front'), q = await combo(p, 'behind'); ok(r.concat(q).every(x => x && x.stun === 0), `Hrolf's hits, front and behind: stun ${r.concat(q).map(x => x.stun)}`); }
await p.close(); p = await field('sigrun'); { const q = await combo(p, 'behind'); ok(q.every(x => x && x.stun === 0), `Sigrun from behind: stun ${q.map(x => x.stun)}`); } await p.close();
ok(!errs.length, 'no errors ' + errs.slice(0, 3).join(' | ')); await b.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
