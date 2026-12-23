// OTHO4 (Arjun 9 Dec) Otho's army: Autootho (85 health, 16 a hit, 1.26 a second, 5.05 m/s; Oak Frame gets back up once (ARMY3; was +25%), Bronze
// Plating +30%/+15%; no spears), fabri (after a castle, at most 4; 60 health, 16 m, a bolt every 1.5 s: 10 to soldiers,
// 20 to machines and gates; count as archers for cavalry), and repair (10/s, at most 3 on one, the ballista first, a hit
// stops it 2 s, Autootho only out of combat, a broken gate never; the drag order). Run from game/.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=otho&botchamp=titus', quality: 'low' }), errs = [];
page.on('pageerror', e => errs.push(e.message));
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
const r = await page.evaluate(async () => {
  const F = window.__fb, { G } = F, sim = await import('/src/core/sim.js'), A = await import('/src/core/sim/abilities.js'), army = await import('/src/core/sim/army.js');
  const st = await import('/src/core/state.js'), stats = await import('/src/champions/stats.js'), MC = await import('/src/core/sim/machines.js'), FB = await import('/src/core/sim/fabri.js');
  const M = await import('/src/core/sim/melee.js'), AR = await import('/src/champions/army.js'), SP = await import('/src/core/sim/step.js');
  const me = G.player, o = {}, ti = me.ti, s = G.teams[ti];
  const e = [1, 2, 3].map(k => (ti + k) % 4).find(t => st.isEnemyTi(ti, t));
  for (const q of G.teams) if (q) q.thinkT = 1e9;
  G.units.forEach(u => { if (u !== me && !u.dead && Math.hypot(u.x - me.x, u.z - me.z) < 60) { u.x += 400; u.z += 400; } });
  const run = t => { for (let k = 0; k < t * 30; k++) F.step(1); };
  // Autootho's numbers and tiers
  for (const u of G.units) if (!u.dead && !u.leader && u.ti === ti) { u.dead = true; u.x += 900; } run(.1); G.units = G.units.filter(u => !(u.dead && u.ti === ti && !u.leader));
  const a = sim.mkUnit(ti, me.x + 2, me.z, 'foot'); o.auto = { tag: !!a.auto, hp: Math.round(a.max), dmg: +a.dmg.toFixed(1), rate: +(1 / a.gap).toFixed(2), spd: +a.spd.toFixed(2), spear: AR.spearman(a) };
  s.gold = 9999; army.buyUpgrade(ti, 'foot1'); o.oak = Math.round(a.max); army.buyUpgrade(ti, 'foot2'); o.bronze = [Math.round(a.max), +a.dmg.toFixed(1), AR.spearman(a)];
  // fabri: locked until a castle; then at most 4
  o.lockedNoCastle = !army.fabriOk(ti) && !army.recruit(ti, 'arch');
  const h = G.holds.find(q => q.kind === 'castle'); const own0 = h.owner; h.owner = G.ALLY[st.colorOf(ti)];
  o.unlocked = army.fabriOk(ti); s.gold = 9999; let n = 0; for (let k = 0; k < 6; k++) if (army.recruit(ti, 'arch')) n++; o.fabriN = n;
  const fb = G.units.filter(u => !u.dead && u.fabri && u.ti === ti); o.fabri = { hp: fb[0] && Math.round(fb[0].max), range: fb[0] && fb[0].range, shoot: fb[0] && fb[0].shootBase, arrow: fb[0] && fb[0].arrow, repair: fb[0] && fb[0].repair };
  // all four to Otho's side, out of the fight
  for (const f of fb) { f.x = me.x + 3; f.z = me.z - 2; f.thinkT = 0; }
  // the Giant Ballista and a scorpion, both hurt: the ballista first, at most 3 on one, 10/s each
  G.teams[ti].lvl = 7; stats.applyChamp(me); G.teams[ti].cds.ult = 0;
  A.useAbility(ti, 'ult', { x: me.x, z: me.z + 3 }); run(1); A.useAbility(ti, 'sp2', { x: me.x + 4, z: me.z + 3 });
  const B = MC.machinesOf(ti, 'gb')[0], S = MC.machinesOf(ti, 'sc')[0]; B.hp = 200; S.hp = 100; B.until = G.T + 60;
  run(.1); FB.fabriTick(); const onB = fb.filter(f => f.repTg && f.repTg.key === 'm' + B.id).length, onS = fb.filter(f => f.repTg && f.repTg.key === 'm' + S.id).length; o.split = [onB, onS];
  const b0 = B.hp; run(4); o.bRate = Math.round((B.hp - b0) / 4);
  // a hit fabri stops 2 s
  const f0 = fb.find(f => f.repTg); if (f0) { f0.lastHit = G.T; FB.fabriTick(); o.hitStops = !f0.repTg; }
  // Autootho repaired only out of combat
  B.hp = B.max; S.hp = S.max; a.hp = 30; a.lastHit = G.T; run(1); o.hotAuto = Math.round(a.hp - 30); a.lastHit = -99; a.lastSwingT = -99; a.fd = 99; run(3); o.calmAuto = Math.round(a.hp - 30);
  // a broken gate is never touched; a damaged plate is topped up
  const cw = G.layout.cwalls.find(c => c.hid === h.id), gs = G.cgates[h.id]; o.gates = !!(cw && gs);
  if (cw && gs) { gs.lv = 1; gs.max = [400, 400, 400, 400]; gs.hp = [400, 400, 400, 400]; gs.broken = 0; const g = SP.gatesOf ? SP.gatesOf(cw)[0] : null;
    for (const f of fb) { f.x = g.x + 1; f.z = g.z + 1; }
    gs.hp[g.gi] = 0; gs.broken = 1 << g.gi; o.brokenStays = !FB.repairSpot(ti, g.x, g.z);
    gs.broken = 0; gs.hp[g.gi] = 350; const top = Math.min(400, Math.ceil(350 / SP.plateHp(g.gi) - 1e-6) * SP.plateHp(g.gi));
    o.plateSpot = FB.repairSpot(ti, g.x, g.z); for (const u of G.units) if (!u.dead && st.isEnemyTi(u.ti, ti) && Math.hypot(u.x - g.x, u.z - g.z) < 30) { u.x += 500; u.z += 500; }
    for (const f of fb) { f.x = g.x + 1; f.z = g.z + 1; f.foe = null; f.fd = 1e9; } a.hp = a.max; run(8); o.plate = [Math.round(gs.hp[g.gi]), top]; o.gTg = fb.map(f => f.repTg && f.repTg.key); }
  // drag-to-repair: the order onto the scorpion sends them, from further than 8 m
  S.hp = 100; for (const f of fb) { f.x = me.x - 12; f.z = me.z - 10; }
  o.drag = FB.orderRepair(ti, S.x, S.z); FB.fabriTick(); o.sent = fb.filter(f => f.repTg && f.repTg.key === 'm' + S.id).length;
  // cavalry beats fabri (counted as archers); no archer bonus for their bolts on infantry
  const cav = sim.mkUnit(e, me.x, me.z, 'cav'); cav.thinkT = 1e9; const f1 = fb[0]; f1.hp = f1.max = 1000; const h1 = f1.hp; cav.dmg = 20; o.cavM = !!cav.mounted; M.hit(cav, f1, 1, { fixed: 20 }); o.cavX = +((h1 - f1.hp) / 20).toFixed(2);
  h.owner = own0; return o;
});
console.log(JSON.stringify(r));
ok(r.auto.tag && r.auto.hp === 90 && r.auto.dmg === 16 && r.auto.rate === 1.26 && r.auto.spd === 5.05 && !r.auto.spear, `Autootho ${JSON.stringify(r.auto)}`);
ok(r.oak === 90 && r.bronze[0] === 117 && r.bronze[1] === 18.4 && !r.bronze[2], `Oak Frame ${r.oak}, Bronze Plating ${r.bronze}`);
ok(r.lockedNoCastle && r.unlocked && r.fabriN === 4, `fabri after a castle, at most 4 (${r.fabriN})`);
ok(r.fabri.hp === 60 && r.fabri.range === 16 && r.fabri.shoot === 1.5 && r.fabri.arrow === 10 && r.fabri.repair === 10, `fabri ${JSON.stringify(r.fabri)}`);
ok(r.split[0] === 3 && r.split[1] === 1, `the ballista first, at most 3 on it (${r.split})`);
ok(r.bRate >= 28 && r.bRate <= 32, `3 fabri repair 30 a second (${r.bRate})`);
ok(r.hitStops, 'a hit fabri stops');
ok(r.hotAuto === 0 && r.calmAuto > 5, `Autootho repaired only out of combat (${r.hotAuto} / ${r.calmAuto})`);
ok(r.gates && r.brokenStays && r.plateSpot && r.plate[0] === r.plate[1], `a broken gate stays broken; a damaged plate topped up (${r.plate})`);
ok(r.drag && r.sent >= 1, `drag-to-repair sends them (${r.sent})`);
ok(r.cavX > 1.1, `cavalry beats fabri (${r.cavX}x)`);
ok(!errs.length, `no page errors ${errs.slice(0, 3)}`);
await browser.close(); process.exit(fails ? 1 : 0);
