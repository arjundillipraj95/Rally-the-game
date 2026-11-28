// HUNT1/AIM1/RIPOSTE1 look, phone size 851x393, to /tmp/h1/: 1 the Pounce aim among soldiers (reach ring, red rings,
// the locked champion, the arc); 2 the Hunted mark on him after the Pounce; 3 Titus's Shield up with a full fill;
// 4 the Riposte slam. Run from game/.
import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
import { open, frames } from './stage.mjs';
mkdirSync('/tmp/h1', { recursive: true });
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
async function start(champ) {
  const page = await open(browser, 851, 393, { q: `?crown2=1&champ=${champ}`, quality: 'low' });
  await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
  for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
  await page.evaluate(async () => {
    const { G } = window.__fb, sim = await import('/src/core/sim.js'), st = await import('/src/core/state.js'), stats = await import('/src/champions/stats.js'), Cm = await import('/src/render/camera.js');
    const me = G.player, e = [1, 2, 3].map(k => (me.ti + k) % 4).find(t => st.isEnemyTi(me.ti, t));
    me.mounted = false; G.teams[me.ti].lvl = 7; stats.applyChamp(me); me.hp = me.max = 1e5; for (const s of G.teams) if (s) s.thinkT = 1e9;
    G.units.forEach(u => { if (u !== me && !u.dead && Math.hypot(u.x - me.x, u.z - me.z) < 30) { u.x += 400; u.z += 400; } });
    const put = (u, m, side) => { u.x = me.x + Math.sin(me.face) * m + Math.cos(me.face) * side; u.z = me.z + Math.cos(me.face) * m - Math.sin(me.face) * side; u.vx = u.vz = 0; u.stun = 9; };
    const foe = window.__foe = sim.mkUnit(e, 0, 0, 'captain'); foe.max = foe.hp = 1000; put(foe, 4.5, .8);
    window.__men = [[2, -1], [2.5, 1.5], [3.5, -2], [6, 0]].map(([m, s]) => { const u = sim.mkUnit(e, 0, 0, 'foot'); u.max = u.hp = 5000; put(u, m, s); return u; });
    window.__yaw = me.face; Cm.cam.yaw = window.__yaw;
  });
  return page;
}
const hold = async (page, n) => { for (let k = 0; k < n; k++) { await page.evaluate(async () => { const C = await import('/src/render/camera.js'); C.cam.yaw = window.__yaw; }); await frames(page, 1); } };
let page = await start('sigrun'); await hold(page, 15);
await page.evaluate(async () => { const A = await import('/src/ui/abilaim.js'); A.aimStart(0, document.querySelector('#ab1'), { clientX: 700, clientY: 330 }); });
for (let k = 0; k < 8; k++) { await page.evaluate(async () => { const A = await import('/src/ui/abilaim.js'); A.aimMove({ clientX: 712, clientY: 250 }); }); await hold(page, 1); }
await page.screenshot({ path: '/tmp/h1/1-pounce-aim.png' });
await page.evaluate(async () => { const A = await import('/src/ui/abilaim.js'); A.aimCancel(); const { G } = window.__fb, S = await import('/src/core/sim/sigrun.js'), C = await import('/src/champions/index.js'), me = G.player, f = window.__foe; f.stun = 0; S.startPounce(me, { x: f.x, z: f.z, tap: true }, C.champOf(me.ti).sp1); });
await hold(page, 24); await page.screenshot({ path: '/tmp/h1/2-hunted.png' });
await page.close();
page = await start('titus'); await hold(page, 10);
await page.evaluate(async () => { const { G } = window.__fb, SC = await import('/src/core/sim/scutum.js'), mel = await import('/src/core/sim/melee.js'), C = await import('/src/champions/index.js'), me = G.player, f = window.__foe;
  f.x = me.x + Math.sin(me.face) * 1.8; f.z = me.z + Math.cos(me.face) * 1.8; f.stun = 0;
  SC.raiseScutum(me, C.champOf(me.ti).sp2); for (let k = 0; k < 4; k++) mel.hit(f, me, 1, { fixed: 40 }); });
await hold(page, 8); await page.screenshot({ path: '/tmp/h1/3-shield-full.png' });
await page.evaluate(async () => { const { G } = window.__fb, SC = await import('/src/core/sim/scutum.js'); SC.dropScutum(G.player, 'tap'); });
await hold(page, 5); await page.screenshot({ path: '/tmp/h1/4-riposte.png' });
await browser.close(); console.log('shots done');
