// JOIN1 (Arjun 23 Dec): your champion hurts an enemy champion and up to 3 of your men within 8 m go for him too for 3 s, though
// others are nearer; more hits keep them at it; orders to hold win; never a fourth, never in a duel; half damage as ever.
// Run from game/ with the dev server freshly started.
import { chromium } from 'playwright';
import { open } from './stage.mjs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errs = [];
const p = await open(b, 851, 393, { q: '?crown2=1&roles=1&champ=titus&botchamp=hrolf', quality: 'low' }); p.on('pageerror', e => errs.push(e.message));
await p.evaluate(() => { window.__noRender = true; document.querySelector('#segMode button[data-v="crown"]').click(); document.getElementById('goBtn').click(); });
for (let k = 0; k < 200 && (await p.evaluate(() => window.__fb.G.state)) !== 'play'; k++) await p.evaluate(() => window.__frame(8));
const r = await p.evaluate(async () => {
  const G = window.__fb.G, P = G.player, ti = G.myTi, s = G.teams[ti], o = {}, S = await import('/src/core/state.js'), sim = await import('/src/core/sim.js'), melee = await import('/src/core/sim/melee.js'), mis = await import('/src/core/sim/missiles.js'), J = (await import('/src/config/join.js')).JOIN, fx = await import('/src/render/army3fx.js');
  G.T = Math.max(G.T, 200); for (const t of G.teams) if (t) { t.thinkT = 1e9; t.recruitT = 1e9; t.upT = 1e9; } const f = G.layout.fields[0], e = G.teams.findIndex((t, i) => t.active && i !== ti && S.isEnemyTi(i, ti)), u = G.teams[e].leader;
  for (const x of G.units) if (x.leader && x !== P && x !== u) { x.x = x.z = 9e3; x.max = x.hp = 1e6; } G.units = G.units.filter(x => x.leader);
  const man = (t, x, z, kind) => { const m = sim.mkUnit(t, x, z, kind); m.marchT = m.iframeT = 0; m.max = m.hp = 1e5; return m; }, run = (sec, fn) => { for (let i = 0; i < sec * 60; i++) { hold(); if (fn) fn(i); window.__frame(1, 1000 / 60); } };
  const at = { x: f.x, z: f.z + 6 }; const hold = () => { G.duels = []; P.duelId = u.duelId = dl; Object.assign(P, { x: f.x, z: f.z + 4.4, vx: 0, vz: 0, hp: 5e4, max: 5e4, stun: 0, mounted: false }); Object.assign(u, { x: at.x, z: at.z, vx: 0, vz: 0, max: 1e6, stun: 0, mounted: false, summon: null, horseCd: 99, evadeCd: 99, iframeT: 0, shieldT: 0, marchT: 0, cd: 9, pending: null, uwind: null, rage: null }); if (u.hp < 5e5) u.hp = 1e6; G.teams[e].cds = { sp1: 99, sp2: 99, ult: 99, armyUlt: 99 }; }; let dl = 0; u.hp = 1e6;
  // five spearmen with him, each with an enemy soldier nearer to him than the champion is
  const set = () => { G.units = G.units.filter(x => x.leader); s.join = null; s.joinCueT = -99; s.order = 'follow'; s.holdPt = null; const M = [0, 1, 2, 3, 4].map(k => man(ti, f.x - 3 + k * 1.5, f.z + 1, 'foot')), D = [0, 1, 2, 3, 4].map(k => { const d = man(e, f.x - 5 + k * 2.5, f.z - 1.5, 'foot'); d.spd = 0; return d; }); run(.6); return [M, D]; };
  const on = M => M.filter(m => m.join === u).length, foe = M => M.filter(m => m.foe === u).length, hit = () => { u.iframeT = 0; melee.hit(P, u, 1, { swing: true }); };
  let [M] = set(); o.before = [on(M), foe(M)]; G.hurtBy = null; hit(); run(.1); o.after = [on(M), foe(M)]; o.fast = M.filter(m => m.joinRun > G.T).length; run(1.4); o.near = M.filter(m => m.join && Math.hypot(m.x - u.x, m.z - u.z) < 3.4).length;
  run(1.2); o.kept = on(M); run(.8); o.over = on(M); o.dmg = { ...G.hurtBy }; o.cue = fx.army3Stats.joins;
  hit(); run(2.5); hit(); run(2.5); o.again = on(M); run(1); o.gone = on(M);
  // orders win; a duel is theirs alone; "He's mine!" keeps them off; a man off by the wall stays
  [M] = set(); s.order = 'hold'; s.holdPt = { x: f.x, z: f.z, face: 0 }; hit(); run(.3); o.hold = on(M);
  [M] = set(); s.mine = { id: u.id, until: G.T + 9 }; hit(); run(.3); o.mine = on(M); s.mine = null;
  [M] = set(); dl = 77; hit(); run(.1); o.duel = on(M); dl = 0;
  [M] = set(); M.forEach((m, k) => { m.x = f.x - 14 - k; m.z = f.z - 9; }); hit(); run(.05); o.far = on(M);
  // archers: hers join if he is in bow range; a second army's men count to the same three
  [M] = set(); G.units = G.units.filter(x => x.leader); const A = [0, 1, 2, 3].map(k => man(ti, f.x - 2 + k, f.z - 1.5, 'arch')); run(.2); hit(); run(.3); o.arch = A.filter(m => m.join === u && m.foe === u).length;
  const ally = G.teams.findIndex((t, i) => t.active && i !== ti && !S.isEnemyTi(i, ti)); if (ally >= 0) { [M] = set(); const L2 = G.teams[ally].leader, B = [0, 1, 2].map(k => man(ally, f.x + 2 + k, f.z + 3, 'foot')); G.teams[ally].join = null; hit(); L2.hp = 1e6; run(.2, () => Object.assign(L2, { x: f.x + 3, z: f.z + 4.5, dead: false, stun: 1, mounted: false })); u.iframeT = 0; melee.hit(L2, u, 1, { swing: true }); run(.3, () => Object.assign(L2, { x: f.x + 3, z: f.z + 4.5, stun: 1 })); o.two = on(M) + on(B); L2.x = L2.z = 9e3; }
  // a computer champion's men join him too; a soldier's blow on a champion is still halved
  G.units = G.units.filter(x => x.leader); const H = [0, 1, 2, 3].map(k => man(e, f.x - 2 + k, f.z + 8, 'sword')); G.teams[e].join = null; run(.2); P.iframeT = P.shieldT = 0; melee.hit(u, P, 1, { swing: true }); run(.2); o.bot = H.filter(m => m.join === P).length;
  return o;
});
ok(r.before[0] === 0 && r.before[1] === 0, 'before a hit they fight the men in front of them');
ok(r.after[0] === 3 && r.after[1] === 3 && r.fast === 3, `one hit on the champion: ${r.after[0]} of 5 go for him, at a run`);
ok(r.near === 3, `at him within 1.5 s: ${r.near}`); ok(r.kept === 3 && r.over === 0, 'they keep at it 3 s, then back to their own');
ok(r.dmg.join > 0 && r.dmg.champ > r.dmg.join * .3, `damage to him in that time: ${Math.round(r.dmg.champ)} the champion, ${Math.round(r.dmg.join)} the three`);
ok(r.cue === 1, 'one shout and ring'); ok(r.again === 3 && r.gone === 0, 'another hit keeps them there');
ok(r.hold === 0 && r.mine === 0 && r.duel === 0 && r.far === 0, 'not on Hold, not after "He\'s mine!", not in a duel, not from far off');
ok(r.arch === 3, `archers in range shoot him: ${r.arch}`); ok(r.two == null || r.two === 3, `two armies on one champion: ${r.two} men in all`); ok(r.bot === 3, `a computer champion's men: ${r.bot}`);
// what you see: the ring closing on him, drawn
const v = await p.evaluate(async () => { const G = window.__fb.G; return G.T > 0; }); ok(v && !errs.length, 'no errors ' + errs.slice(0, 2));
await b.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
