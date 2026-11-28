// READ1 analysis: where does your champion get lost? Phone-sized shots (851x393) of crowd moments. Shots in /tmp/read.
// SOLDIER=1.25 renders soldiers smaller (?bodys=, today 1.45). CHAMP=titus|devi|sigrun.
import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
import { open, frames } from './stage.mjs';
const DIR = '/tmp/read' + (process.env.SOLDIER ? '-s' + process.env.SOLDIER : ''); mkdirSync(DIR, { recursive: true });
const champ = process.env.CHAMP || 'titus';
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await open(browser, 851, 393, { q: `?crown2=1&champ=${champ}` + (process.env.SOLDIER ? '&bodys=' + process.env.SOLDIER : ''), quality: 'high' });
const ev = (f, a) => page.evaluate(f, a);
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
for (let k = 0; k < 60 && (await ev(() => window.__fb.G.T)) < 25; k++) await frames(page, 30);
const shot = async name => { await frames(page, 8); await page.screenshot({ path: `${DIR}/${name}.png` }); console.log('shot', name); };
const walk = async (s, wz = 1) => { for (let k = 0; k < s * 30; k++) { await ev(w => { window.__fb.step(1, 1 / 30, { wx: 0, wz: w, mag: 1 }); }, wz); } };

// 1. marching: you walk with your army behind and around you
await walk(4); await shot('1-march');
// 2. standing still in your own army (it gathers round you)
await ev(() => window.__fb.step(90, 1 / 30, true)); await shot('2-in-own-army');
// 3. a melee: an enemy champion and his men brought in front of you, three seconds of fighting
const setup = await ev(async () => {
  const { G } = window.__fb, me = G.player, S = await import('/src/core/state.js');
  const en = G.teams.findIndex((s, ti) => s.active && s.leader && !s.leader.dead && S.isEnemyTi(me.ti, ti));
  const f = me.face || 0, ax = me.x + Math.sin(f) * 7, az = me.z + Math.cos(f) * 7;
  let n = 0; for (const u of G.units) if (!u.dead && u.ti === en) { const a = Math.random() * 6.28, r = u.leader ? 1 : 2 + Math.random() * 5; u.x = ax + Math.sin(a) * r; u.z = az + Math.cos(a) * r; n++; }
  let m = 0; for (const u of G.units) if (!u.dead && u.ti === me.ti && !u.leader) { const a = Math.random() * 6.28, r = 1.5 + Math.random() * 4; u.x = me.x + Math.sin(a) * r; u.z = me.z + Math.cos(a) * r; m++; }
  window.__frame(2); return { en, enemyMen: n, myMen: m, enemyChamp: G.teams[en].leader.champ };
});
console.log('melee', JSON.stringify(setup));
for (let k = 0; k < 3; k++) { await ev(() => { window.__fb.step(30, 1 / 30, true); window.__fb.attack(); }); await frames(page, 2); }
await shot('3-melee');
await ev(() => { window.__fb.step(45, 1 / 30, true); window.__fb.attack(); }); await shot('4-melee-later');
// 5. a big Crown-style crowd: every army within 14 m in front of you, two seconds of fighting
await ev(() => { const { G } = window.__fb, me = G.player, f = me.face || 0, ax = me.x + Math.sin(f) * 8, az = me.z + Math.cos(f) * 8;
  for (const u of G.units) if (!u.dead && u !== me) { const a = Math.random() * 6.28, r = (u.leader ? 2 : 1) + Math.random() * (u.ti === me.ti ? 5 : 9); const cx = u.ti === me.ti ? me.x : ax, cz = u.ti === me.ti ? me.z : az; u.x = cx + Math.sin(a) * r; u.z = cz + Math.cos(a) * r; }
  window.__frame(2); });
for (let k = 0; k < 2; k++) { await ev(() => { window.__fb.step(30, 1 / 30, true); window.__fb.attack(); }); await frames(page, 2); }
await shot('5-crowd');
await ev(() => { window.__fb.step(30, 1 / 30, { wx: 0, wz: 1, mag: 1 }); }); await shot('6-crowd-walk-in');
const cnt = await ev(() => { const me = window.__fb.G.player; return window.__fb.G.units.filter(u => !u.dead && Math.hypot(u.x - me.x, u.z - me.z) < 15).length; });
console.log('units within 15 m:', cnt);
await browser.close();
