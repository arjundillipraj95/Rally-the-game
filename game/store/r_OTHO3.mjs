// OTHO3 (Arjun 9 Dec) Otho's machines: the Scorpion (2 charges, 2 s apart, 15 s each; two on the field, a third
// replaces the oldest; 240 health; 20 a bolt every 0.8 s; closest enemy first, switching to a champion who hits a
// champion) and the Giant Ballista (8 s, 480 health, a bolt a second at champions first, piercing: 50 champions, 20 soldiers; on a gate). Kills
// by them are Otho's. Run from game/.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=otho&botchamp=titus', quality: 'low' }), errs = [];
page.on('pageerror', e => errs.push(e.message));
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
const r = await page.evaluate(async () => {
  const F = window.__fb, { G } = F, sim = await import('/src/core/sim.js'), A = await import('/src/core/sim/abilities.js');
  const st = await import('/src/core/state.js'), SP = await import('/src/core/sim/step.js'), stats = await import('/src/champions/stats.js'), MC = await import('/src/core/sim/machines.js'), T = await import('/src/core/sim/turret.js');
  const me = G.player, o = {};
  const e = [1, 2, 3].map(k => (me.ti + k) % 4).find(t => st.isEnemyTi(me.ti, t));
  for (const s of G.teams) if (s) s.thinkT = 1e9;
  G.units.forEach(u => { if (u !== me && !u.dead && Math.hypot(u.x - me.x, u.z - me.z) < 60) { u.x += 400; u.z += 400; } });
  G.teams[me.ti].lvl = 7; stats.applyChamp(me);
  const run = s => { for (let k = 0; k < s * 30; k++) F.step(1); };
  const man = (ti, dx, dz, kind = 'foot', hp = 5000) => { const m = sim.mkUnit(ti, me.x + dx, me.z + dz, kind); m.max = m.hp = hp; m.thinkT = 1e9; return m; };
  const at = (dx, dz) => ({ x: me.x + dx, z: me.z + dz });
  // charges and the 2 s gap
  o.s1 = A.useAbility(me.ti, 'sp2', at(-3, 2)); o.s2now = A.useAbility(me.ti, 'sp2', at(3, 2)); run(2.1); o.s2 = A.useAbility(me.ti, 'sp2', at(3, 2));
  o.n = MC.machinesOf(me.ti, 'sc').length; o.hp = MC.machinesOf(me.ti, 'sc').map(w => w.hp);
  run(15.1); o.s3 = A.useAbility(me.ti, 'sp2', at(0, -3)); o.replaced = MC.machinesOf(me.ti, 'sc').length === 2 && !MC.machinesOf(me.ti, 'sc').some(w => w.x < me.x - 2);
  // closest first: a near footman and a far one; then an enemy champion hitting Otho takes over
  const sc = MC.machinesOf(me.ti, 'sc'); for (const w of sc) { w.hp = 0; } run(.2);
  G.teams[me.ti].chg.sp2 = { n: 2, t: 0 }; G.teams[me.ti].cds.sp2 = 0; A.useAbility(me.ti, 'sp2', at(0, 3)); const S = MC.machinesOf(me.ti, 'sc')[0];
  const near = man(e, 0, 7), far = man(e, 0, 12); const foe = G.teams[e].leader; foe.dead = false; foe.mounted = false; foe.hp = foe.max = 5000; foe.x = me.x + 3; foe.z = me.z + 12; foe.thinkT = 1e9;
  o.first = MC.machineTarget(S) === near ? 'near' : MC.machineTarget(S) === foe ? 'champ' : 'other';
  T.champHit(foe, me); o.aggro = MC.machineTarget(S) === foe ? 'champ' : 'other';
  foe.champHitT = -99; S.shootCd = 0; MC.machineStep(S, 1 / 30); const ar = G.arrows[G.arrows.length - 1]; o.perSec = ar.jd / S.shootCd; o.boltTo = ar.tg === near; o.safe = [near.inSafe, foe.inSafe, me.inSafe, Math.round(me.x), Math.round(me.z)];
  // health and breaking: an enemy champion's blows bring it down
  for (const m of [near, far]) { m.dead = true; m.x += 900; } foe.x += 300;
  o.towerHit = (() => { const u = { ti: e, dmg: 30, leader: true, x: S.x, z: S.z }; const b = S.hp; for (let k = 0; k < 50 && S.hp > 0; k++) SP.hitTower(u, S); return Math.round(b); })();
  run(.2); o.broken = !MC.machinesOf(me.ti, 'sc').length;
  // kill credit: a man killed by a scorpion is Otho's
  G.teams[me.ti].chg.sp2 = { n: 2, t: 0 }; G.teams[me.ti].cds.sp2 = 0; A.useAbility(me.ti, 'sp2', at(0, 3));
  const menK0 = G.teams[me.ti].capK | 0, men0 = G.teams[me.ti].menK | 0; const v = man(e, 0, 6, 'foot', 30); run(2.5); o.killed = v.dead; o.credit = ((G.teams[me.ti].capK | 0) - menK0) + '/' + ((G.teams[me.ti].menK | 0) - men0);
  // the Giant Ballista (OTHO9): 1 s bolts, 50 champions / 20 soldiers, 8 s
  for (const w of MC.machinesOf(me.ti)) w.hp = 0; run(.2);
  G.teams[me.ti].cds.ult = 0; me.uwind = null; o.gb = A.useAbility(me.ti, 'ult', at(0, 3)); run(1.2); const B = MC.machinesOf(me.ti, 'gb')[0]; o.gbHp = B && B.hp;
  // OTHO9: champions first, the bolt flies on through the line: the soldier in front takes 20, the champion behind 50
  const s1 = man(e, 0, 8); foe.x = me.x; foe.z = me.z + 15; foe.hp = 5000; foe.vx = foe.vz = 0; foe.iframeT = 0;
  o.gbFirst = MC.machineTarget(B) === foe ? 'champ' : 'other'; B.shootCd = 0; MC.machineStep(B, 1 / 30); o.gbEvery = B.shootCd; o.pierce = !!G.arrows[G.arrows.length - 1].pierce;
  run(.6); o.gbSoldier = Math.round(5000 - s1.hp); o.gbChamp = Math.round(5000 - foe.hp);
  // dodging: he steps aside as it flies, it misses him
  s1.dead = true; s1.x += 900; B.shootCd = 0; MC.machineStep(B, 1 / 30); foe.x += 4; const fh = foe.hp; run(.6); o.dodged = Math.round(fh - foe.hp) === 0;
  run(9); o.gbGone = !MC.machinesOf(me.ti, 'gb').length;
  return o;
});
console.log(JSON.stringify(r));
ok(r.s1 && !r.s2now && r.s2 && r.n === 2 && r.hp.every(h => h === 240), `two scorpions, 2 s apart, 240 health (${r.hp})`);
ok(r.s3 && r.replaced, 'a third replaces the oldest');
ok(r.first === 'near' && r.aggro === 'champ', `closest first (${r.first}), then the champion who hit a champion (${r.aggro})`);
ok(r.perSec === 25 && r.boltTo, `25 a second, at the nearest (${r.perSec})`);
ok(r.broken, `broken by blows (${r.towerHit} health)`);
ok(r.killed && r.credit === '0/1' || r.credit === '1/0', `its kill is Otho's (${r.credit})`);
ok(r.gb && r.gbHp === 480 && r.gbEvery === 1, `Giant Ballista 480, a bolt every ${r.gbEvery} s`);
ok(r.gbFirst === 'champ' && r.pierce && r.gbSoldier === 20 && r.gbChamp === 50, `champion first (${r.gbFirst}); pierces: ${r.gbSoldier} to the soldier in front, ${r.gbChamp} to the champion`);
ok(r.dodged, 'a champion who steps aside dodges it');
ok(r.gbGone, 'gone after 8 s');
ok(!errs.length, `no page errors ${errs.slice(0, 3)}`);
await browser.close(); process.exit(fails ? 1 : 0);
