// LUNGE1 / LOCK1 / AXE1 look at 851x393, to /tmp/hold/: 1 Sigrun's ring gold on the wolf; 2 the lunge in the air;
// 3 the bite; 4 Devi's hold ring; 5 Hrolf with the axe in the battle. Run from game/.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
async function battle(champ) {
  const page = await open(browser, 851, 393, { q: `?crown2=1&champ=${champ}`, quality: 'low' });
  await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
  for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
  return page;
}
const setup = page => page.evaluate(async () => {
  const { G } = window.__fb, st = await import('/src/core/state.js'), army = await import('/src/core/sim/army.js'), Wd = await import('/src/core/world.js');
  const me = G.myTi, p = G.player, foeTi = [1, 2, 3].map(k => (me + k) % 4).find(t => st.isEnemyTi(me, t)), foe = G.teams[foeTi].leader;
  for (const s of G.teams) if (s) s.thinkT = 1e9; window.__foe = foe;
  foe.dead = false; foe.hp = foe.max; foe.x = p.x + Math.sin(p.face) * 9; foe.z = p.z + Math.cos(p.face) * 9; foe.y = Wd.groundY(foe.x, foe.z); foe.face = p.face + Math.PI; foe.vx = foe.vz = 0;
  return !!foe;
});
const hold = (page, n, held = true) => page.evaluate(([n, held]) => { const I = window.__inp; }, [n, held]);
let page = await battle('sigrun');
await setup(page);
await page.evaluate(async () => { const { G } = window.__fb, army = await import('/src/core/sim/army.js'), p = G.player; if (!p.mounted) { const h = { id: ++G.horseN, x: p.x, z: p.z, face: p.face, state: 'coming', rider: p, t: 0, spd: 0, ti: p.ti, fall: 1 }; G.horses.push(h); army.mountUp(p, h); } });
await frames(page, 10);
await page.keyboard.down('Space');
const sim = 'await import("/src/core/sim.js")';
for (let k = 0; k < 40; k++) { await frames(page, 1); const q = await page.evaluate(async () => { const s = await import('/src/core/sim.js'), { G } = window.__fb, f = window.__foe, p = G.player; f.x = p.x + Math.sin(p.face) * Math.max(3, Math.hypot(f.x - p.x, f.z - p.z) - .25); f.z = p.z + Math.cos(p.face) * Math.max(3, Math.hypot(f.x - p.x, f.z - p.z) - .25); return s.rideQuality(p, f); }); if (q === 'perfect' && k > 6) break; }
console.log('S', JSON.stringify(await page.evaluate(async () => { const s = await import('/src/core/sim.js'), { G } = window.__fb, p = G.player, f = window.__foe; return { ready: p.rideReady, tg: p.rideTg === f, d: Math.hypot(f.x - p.x, f.z - p.z), q: s.rideQuality(p, f), ahT: p.ahT, mounted: p.mounted, state: G.state }; })));
await page.screenshot({ path: '/tmp/hold/1-sigrun-gold.png' });
await page.keyboard.up('Space');
await frames(page, 4); await page.screenshot({ path: '/tmp/hold/2-lunge.png' });
await frames(page, 5); await page.screenshot({ path: '/tmp/hold/3-bite.png' });
await page.close();
page = await battle('devi'); await setup(page);
await page.evaluate(async () => { const { G } = window.__fb, army = await import('/src/core/sim/army.js'); if (G.player.mounted) army.dismount(G.player, false); });
await page.keyboard.down('Space');
await frames(page, 20); console.log('D', JSON.stringify(await page.evaluate(() => { const { G } = window.__fb, p = G.player; return { lock: p.holdTg === window.__foe, any: !!p.holdTg, ahT: p.ahT, T: G.T, last: p.lastSwingT, cd: p.cd, rTg: !!p.rTg, mounted: p.mounted, foeDead: window.__foe.dead, human: p.human, d: Math.hypot(window.__foe.x - p.x, window.__foe.z - p.z) }; }))); await page.screenshot({ path: '/tmp/hold/4-devi-lock.png' }); await page.close();
page = await battle('hrolf'); await frames(page, 10); await page.screenshot({ path: '/tmp/hold/5-hrolf.png' });
await browser.close();
