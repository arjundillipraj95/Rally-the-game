// HROLF1 look, phone 851x393, to /tmp/h1/: 1 Hrolf on foot with axemen and rammers by him; 2 on Gristle; 3 Thunder
// Drop landing; 4 A Round for the Table; 5 Last Round (amber); 6 his rammers at an enemy gate. Run from game/.
import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
import { open, frames } from './stage.mjs';
mkdirSync('/tmp/h1', { recursive: true });
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=hrolf', quality: 'low' });
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
const ev = (f, a) => page.evaluate(f, a);
await ev(async () => {
  const { G } = window.__fb, stats = await import('/src/champions/stats.js'), sim = await import('/src/core/sim.js');
  const me = G.player; G.teams[me.ti].lvl = 7; stats.applyChamp(me); me.hp = me.max; for (const s of G.teams) if (s) s.thinkT = 1e9;
  window.__mine = [];
  for (let k = 0; k < 4; k++) { const u = sim.mkUnit(me.ti, me.x + (k - 1.5) * 1.6, me.z - 3.5, 'sword'); u.thinkT = 1e9; window.__mine.push(u); }
  for (let k = 0; k < 2; k++) { const u = sim.mkUnit(me.ti, me.x + (k ? 3.5 : -3.5), me.z - 1, 'ram'); u.thinkT = 1e9; window.__mine.push(u); }
});
await frames(page, 30); await page.screenshot({ path: '/tmp/h1/1-hrolf-army.png' });
await ev(async () => { const { G } = window.__fb, army = await import('/src/core/sim/army.js'), me = G.player; const hh = { id: ++G.horseN, x: me.x, z: me.z, face: 0, state: 'coming', rider: me, t: 0, spd: 0, ti: me.ti, fall: 1 }; G.horses.push(hh); army.mountUp(me, hh); });
await frames(page, 20); await page.screenshot({ path: '/tmp/h1/2-gristle.png' });
await ev(async () => { const { G } = window.__fb, A = await import('/src/core/sim/abilities.js'), sim = await import('/src/core/sim.js'), st = await import('/src/core/state.js'), me = G.player;
  const e = [1, 2, 3].map(k => (me.ti + k) % 4).find(t => st.isEnemyTi(me.ti, t)); const fx = me.x + Math.sin(me.face) * 5, fz = me.z + Math.cos(me.face) * 5;
  for (let k = 0; k < 4; k++) { const u = sim.mkUnit(e, fx + (k - 1.5), fz + (k % 2), 'foot'); u.thinkT = 1e9; }
  G.teams[me.ti].cds = {}; A.useAbility(me.ti, 'sp1', { x: fx, z: fz }); });
await frames(page, 22); await page.screenshot({ path: '/tmp/h1/3-thunder-drop.png' });
await ev(async () => { const { G } = window.__fb, A = await import('/src/core/sim/abilities.js'), me = G.player; for (const u of window.__mine) u.hp = u.max * .5; G.teams[me.ti].cds = {}; A.useAbility(me.ti, 'sp2'); });
await frames(page, 8); await page.screenshot({ path: '/tmp/h1/4-round.png' });
await ev(async () => { const { G } = window.__fb, A = await import('/src/core/sim/abilities.js'), me = G.player; G.teams[me.ti].cds = {}; A.useAbility(me.ti, 'ult'); });
await frames(page, 12); await page.screenshot({ path: '/tmp/h1/5-last-round.png' });
await browser.close(); console.log('shots done');
