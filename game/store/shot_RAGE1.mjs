// RAGE1 look, phone 851x393, to /tmp/r1/: 1 Berserkergang on foot (her screen's red edges, the ember glow); 2 on the
// wolf; 3 seen by an enemy (no red screen). Run from game/.
import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
import { open, frames } from './stage.mjs';
mkdirSync('/tmp/r1', { recursive: true });
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=sigrun', quality: 'low' });
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
const go = mount => page.evaluate(async mount => {
  const { G } = window.__fb, A = await import('/src/core/sim/abilities.js'), stats = await import('/src/champions/stats.js'), army = await import('/src/core/sim/army.js'), sim = await import('/src/core/sim.js'), st = await import('/src/core/state.js');
  const me = G.player; G.teams[me.ti].lvl = 7; stats.applyChamp(me); me.hp = me.max; for (const s of G.teams) if (s) s.thinkT = 1e9;
  if (mount && !me.mounted) { const hh = { id: ++G.horseN, x: me.x, z: me.z, face: 0, state: 'coming', rider: me, t: 0, spd: 0, ti: me.ti, fall: 1 }; G.horses.push(hh); army.mountUp(me, hh); }
  const e = [1, 2, 3].map(k => (me.ti + k) % 4).find(t => st.isEnemyTi(me.ti, t));
  if (!window.__men) window.__men = [0, 1, 2].map(k => { const u = sim.mkUnit(e, 0, 0, 'foot'); u.x = me.x + Math.sin(me.face) * (3 + k) + k - 1; u.z = me.z + Math.cos(me.face) * (3 + k); u.stun = 0; return u; });
  G.teams[me.ti].cds = {}; me.rage = null; A.useAbility(G.myTi, 'sp2');
}, mount);
await go(false); await frames(page, 12); await page.screenshot({ path: '/tmp/r1/1-rage-foot.png' });
await page.evaluate(() => { window.__fb.G.player.rage = null; }); await frames(page, 10);
await go(true); await frames(page, 12); await page.screenshot({ path: '/tmp/r1/2-rage-wolf.png' });
await browser.close(); console.log('shots done');
