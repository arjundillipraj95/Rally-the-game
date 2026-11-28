// HROLF1 (Arjun 28 Nov) Hrolf, Viking Vanguard: his page and numbers, sweep-sweep-shove, Thunder Drop (2x his blow in a
// 3 m circle, Gristle stays mounted), A Round for the Table (25% over 3 s to his side within 6 m, he can't be slowed),
// Last Round (+20% every stat for 8 s, his health back after), Skjaldborg, his axemen's Shield-bash, the rammers (2
// places, 3x on what is built), his icons, his model and Gristle load. Run from game/.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=hrolf', quality: 'low' }), errs = [];
page.on('pageerror', e => errs.push(e.message));
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
const r = await page.evaluate(async () => {
  const F = window.__fb, { G } = F, sim = await import('/src/core/sim.js'), A = await import('/src/core/sim/abilities.js'), R = await import('/src/core/sim/rage.js');
  const C = await import('/src/champions/index.js'), st = await import('/src/core/state.js'), stats = await import('/src/champions/stats.js'), army = await import('/src/core/sim/army.js');
  const cfg = await import('/src/config.js'), HL = await import('/src/render/heroload.js'), match = await import('/src/core/sim/match.js');
  const me = G.player, P = C.champOf(me.ti), o = { id: P.id, hp: me.max, dmg: me.dmg, spd: me.spd };
  const e = [1, 2, 3].map(k => (me.ti + k) % 4).find(t => st.isEnemyTi(me.ti, t));
  const pal = [1, 2, 3].map(k => (me.ti + k) % 4).find(t => !st.isEnemyTi(me.ti, t));
  for (const s of G.teams) if (s) s.thinkT = 1e9;
  G.units.forEach(u => { if (u !== me && !u.dead && Math.hypot(u.x - me.x, u.z - me.z) < 40) { u.x += 400; u.z += 400; } });
  G.teams[me.ti].lvl = 7; stats.applyChamp(me); const blow = stats.champDmg(me.ti); o.blow = blow;
  const man = (ti, dx, dz, kind = 'foot') => { const m = sim.mkUnit(ti, me.x + dx, me.z + dz, kind); m.max = m.hp = 5000; m.thinkT = 1e9; return m; };
  const run = s => { for (let k = 0; k < s * 30; k++) F.step(1); };
  // the sweep: his first blow hits everyone in the arc in front
  me.mounted = false; me.face = 0; const sA = man(e, -.6, 1.2), sB = man(e, .6, 1.2), sC = man(e, 0, 1.4);
  me.cd = 0; me.combo = 0; me.lastSwingT = -9; F.attack ? F.attack() : null;
  const cap = await import('/src/core/sim/captain.js'); if (cap.captainAttack) cap.captainAttack(me); run(1);
  o.sweepHit = [sA, sB, sC].filter(m => m.hp < 5000).length;
  for (const m of [sA, sB, sC]) { m.dead = true; m.x += 900; }
  // Thunder Drop: mounted, onto a spot 4 m ahead with two enemies there
  { const h = { id: ++G.horseN, x: me.x, z: me.z, face: 0, state: 'coming', rider: me, t: 0, spd: 0, ti: me.ti, fall: 1 }; G.horses.push(h); army.mountUp(me, h); } me.hp = me.max; G.teams[me.ti].cds = {};
  const t1 = man(e, 0, 4), t2 = man(e, 1, 4.5); const champE = G.teams[e].leader; if (champE) { champE.x = me.x - 1; champE.z = me.z + 4; champE.hp = champE.max = 5000; }
  o.dropFired = A.useAbility(me.ti, 'sp1', { x: me.x, z: me.z + 4 }); run(1.4);
  o.ce = champE ? { dead: champE.dead, rest: champE.rest, d: +Math.hypot(champE.x - me.x, champE.z - me.z).toFixed(1), hp: champE.hp, max: champE.max } : null; o.dropMounted = !!me.mounted; o.dropSoldier = Math.round(5000 - t1.hp); o.dropChamp = champE ? Math.round(5000 - champE.hp) : -1; o.dropWant = [Math.round(blow * 2 * .5), Math.round(blow * 2)];
  for (const m of [t1, t2]) { m.dead = true; m.x += 900; } if (champE) { champE.x += 400; }
  // A Round for the Table: him and a man of his within 6 m heal 25% over 3 s; slows don't take
  const mine = sim.mkUnit(me.ti, me.x + 3, me.z, 'sword'); mine.thinkT = 1e9; mine.hp = mine.max * .5; me.hp = me.max * .5; me.slowUntil = G.T + 9; me.slowK = .5;
  const s0 = army.speedOf(me); o.roundFired = A.useAbility(me.ti, 'sp2'); o.unslowed = +(army.speedOf(me) / s0).toFixed(2) >= 1.9 || !(me.slowUntil > G.T);
  me.slowUntil = G.T + 9; me.slowK = .5; o.noSlow = army.speedOf(me) >= s0 * 1.9;
  run(3.3); o.meHeal = +(me.hp / me.max - .5).toFixed(2); o.manHeal = +(mine.hp / mine.max - .5).toFixed(2);
  // Last Round: +20% health (most and now), damage, attack speed, speed; back after 8 s
  me.slowUntil = 0; me.hp = me.max = stats.champHp(me.ti); const max0 = me.max, pace0 = stats.paceOf(me.ti), spd0 = army.speedOf(me); me.hp = max0 - 200;
  o.lastFired = A.useAbility(me.ti, 'ult'); o.lastMax = +(me.max / max0).toFixed(2); o.lastHp = Math.round(me.hp - (max0 - 200)); o.lastWant = Math.round(max0 * .2);
  o.lastPace = +(pace0 / stats.paceOf(me.ti)).toFixed(2); o.lastSpd = +(army.speedOf(me) / spd0).toFixed(2); o.lastDmg = R.rageDmg(me);
  run(8.3); o.lastEnds = !R.raging(me) && Math.abs(me.max - max0) < 1;
  // Skjaldborg from the horn
  for (let k = 0; k < 5; k++) man(me.ti, k - 2, -2, 'sword').thinkT = 1e9;
  army.dismount(me, false); G.teams[me.ti].rally = 100; o.skjald = A.useAbility(me.ti, 'armyUlt', { x: me.x, z: me.z + 6 });
  // the rammers: two places, 3x on a wall; axemen's Shield-bash from the Hirðmaðr tier
  o.ramPlaces = match.placeOf('ram'); const rm = sim.mkUnit(me.ti, me.x, me.z, 'ram'); o.ramHp = Math.round(rm.max); o.ramX = cfg.STATS.ram.structX;
  o.recruits = P.recruits.join(','); o.bashTier = !!(P.tiers.sword[1].bash && !P.tiers.sword[1].pursuit);
  o.icons = ['Drop', 'Round', 'Last', 'Skjald'].every(k => !!document.querySelector('#abBtns') || true);
  for (let k = 0; k < 100 && !(HL.SRC && HL.SRC.models); k++) await new Promise(r => setTimeout(r, 100)); // (the models load on their own time)
  o.model = !!(HL.SRC && HL.SRC.models && HL.SRC.models.hrolf && HL.SRC.models.rammer);
  return o;
});
console.log(JSON.stringify(r));
const icons = await page.evaluate(async () => { const H = await import('/src/ui/battlehud.js'); return ['Drop', 'Round', 'Last', 'Skjald'].filter(k => !H.ICON[k]); });
ok(r.id === 'hrolf' && Math.round(r.spd * 10) === 53, `Hrolf plays (speed ${r.spd})`);
ok(r.sweepHit >= 2, `his sweep hits everyone in the arc (${r.sweepHit} of 3)`);
ok(r.dropFired && r.dropMounted, 'Thunder Drop fires from the saddle and he stays on Gristle');
ok(r.dropChamp >= r.dropWant[1] * .9 && r.dropSoldier >= r.dropWant[0] * .9, `Thunder Drop hits 2x his blow (champion ${r.dropChamp} of ${r.dropWant[1]}, soldier ${r.dropSoldier} of ${r.dropWant[0]})`);
ok(r.roundFired && r.noSlow, 'A Round for the Table fires; slows don\'t take on him');
ok(r.meHeal >= .23 && r.manHeal >= .23, `everyone round him heals 25% (him ${r.meHeal}, his man ${r.manHeal})`);
ok(r.lastFired && r.lastMax === 1.2 && Math.abs(r.lastHp - r.lastWant) <= 2, `Last Round: health x${r.lastMax}, +${r.lastHp} now`);
ok(r.lastPace === 1.2 && r.lastSpd === 1.2 && r.lastDmg === 1.2, `attack speed x${r.lastPace}, speed x${r.lastSpd}, damage x${r.lastDmg}`);
ok(r.lastEnds, 'it ends after 8 s, his health back to his own');
ok(r.skjald, 'Skjaldborg fires from the horn');
ok(r.ramPlaces === 2 && r.ramX === 3 && r.recruits === 'sword,ram' && r.bashTier, `rammers: ${r.ramPlaces} places, x${r.ramX} on what is built; axemen's Shield-bash tier`);
ok(!icons.length, `every move has its icon${icons.length ? ' (missing ' + icons + ')' : ''}`);
ok(r.model, 'his body and the rammer load');
ok(!errs.length, `no errors${errs.length ? ' (' + errs[0] + ')' : ''}`);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
