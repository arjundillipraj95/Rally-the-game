// FXE1 spike shots, phone 851x393, EFK=1 with Effekseer, EFK=0 without (same moments) to /tmp/fxe1/<on|off>_*.png:
// Titus's sword hit 1, sword hit 2, shield bash on an enemy champion, then Ram of Cassius into him. Run from game/.
import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
import { open } from './stage.mjs';
const ON = process.env.EFK !== '0', TAG = ON ? 'on' : 'off', OUT = '/tmp/fxe1/'; mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await open(browser, 851, 393, { q: `?crown2=1&champ=titus&botchamp=titus&efk=${ON ? 1 : 0}`, quality: 'high' });
const errs = []; page.on('pageerror', e => errs.push(String(e)));
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn');
const run = n => page.evaluate(n => { for (let i = 0; i < n; i++) { window.__frame(1); if (window.__hold) window.__hold(); } }, n);
for (let k = 0; k < 60 && (await page.evaluate(() => window.__fb.G.state)) !== 'play'; k++) await run(10);
await run(150);
if (ON) { for (let k = 0; k < 60; k++) { const s = await page.evaluate(async () => window.__efk); if (s.loaded >= 4 || s.err) { console.log('efk', JSON.stringify(s)); break; } await run(1); await page.waitForTimeout(500); } }
await page.evaluate(async () => {
  const F = window.__fb, G = F.G, sim = await import('/src/core/sim.js'), L = await import('/src/core/sim/levels.js'), p = G.player, me = G.myTi; L.gainXp(me, 420, 't');
  for (const s of G.teams) if (s) s.thinkT = 1e9;
  if (p.mounted) sim.dismount(p, false); p.vx = p.vz = 0; p.marchT = 0; const C = await import('/src/render/camera.js'); p.face = C.cam.yaw + 1.15; // (turned to his right: the camera sees him side-on)
  const e = G.teams.findIndex((t, i) => t.active && i !== me && G.ALLY[i % 4] !== G.ALLY[me % 4]), E = G.teams[e].leader; if (E.mounted) sim.dismount(E, false);
  const at = (d, s) => [p.x + Math.sin(p.face) * d + Math.cos(p.face) * s, p.z + Math.cos(p.face) * d - Math.sin(p.face) * s];
  [E.x, E.z] = at(9, 4); E.vx = E.vz = 0; E.max = E.hp = 5000; E.face = p.face + Math.PI; E.thinkT = 1e9; E.horseCd = 1e9; window.__E = E;
  const spots = [[1.5, 0], [1.7, -.9], [1.7, .9]]; // enemy archers (no shield to block) in front of him, held in place, never dying
  window.__foes = spots.map(([d, s]) => { const [x, z] = at(d, s), f = sim.mkUnit(e, x, z, 'arch'); f.face = p.face + Math.PI; f.hp = f.max = 5000; f.thinkT = 1e9; return [f, x, z]; });
  const fx = Math.sin(p.face), fz = Math.cos(p.face), rx = Math.cos(p.face), rz = -Math.sin(p.face);
  
  window.__hold = () => { for (const [f, x, z] of window.__foes) { f.x = x; f.z = z; f.vx = f.vz = 0; f.hp = Math.max(f.hp, 100); } };
  window.__tgt = () => window.__foes.reduce((n, [f]) => n + f.hp, 0);
});
await run(4);
// each moment: wait till the blow lands (the Effekseer count, or the game's own hit word when off), then two shots
const landed = () => page.evaluate(async () => window.__efk.played + (window.__lands || 0));
await page.evaluate(async () => { const st = await import('/src/core/state.js'); window.__lands = 0; st.bus.on('efkblow', () => { window.__lands++; }); st.bus.on('fxmsg', e => { if (e && /^fxram(hit|wall|chain|clang|clash)$/.test(e.k)) window.__lands++; }); });
async function moment(name, go) {
  const n0 = await landed(); await go();
  for (let k = 0; k < 60 && (await landed()) === n0; k++) await run(1);
  for (const [k, n] of [[1, 1], [2, 2], [3, 2], [4, 3], [5, 4]]) { await run(n); await page.screenshot({ path: `${OUT}${TAG}_${name}_${k}.png` }); }
}
for (const name of ['1_slash', '2_slash', '3_bash']) { await moment(name, () => page.evaluate(() => window.__fb.attack())); await run(10); }
await run(20);
await page.evaluate(() => { const p = window.__fb.G.player, E = window.__E; window.__fb.G.teams[p.ti].cds = {}; for (const [f] of window.__foes) { f.hp = 0; f.dead = true; }
  const [x, z] = [p.x + Math.sin(p.face) * 6, p.z + Math.cos(p.face) * 6]; E.x = x; E.z = z; window.__hold = () => { if (E.hp >= window.__E0) { E.x = x; E.z = z; E.vx = E.vz = 0; } }; window.__E0 = E.hp;
  });
await moment('4_ram', () => page.evaluate(() => { const E = window.__E; window.__fb.ability(0, { x: E.x, z: E.z }); }));
if (ON) console.log('efk', JSON.stringify(await page.evaluate(async () => window.__efk)));
console.log('shots', TAG, errs.length ? errs.join('\n') : 'no errors');
await browser.close();
