// POSE1 tool: a champion playing a move, shot from the side at several moments, tiled into one picture.
// node store/poseview.mjs <champ> <out.jpg> '<js run once to start the move, given p (his unit), G>' [frames between shots] [shots]
// Run from game/ with vite on 8766.
import { chromium } from 'playwright';
import { execSync } from 'child_process';
import { mkdirSync, rmSync } from 'fs';
import { open, frames } from './stage.mjs';
const [champ = 'titus', out = '/tmp/pose.jpg', start = "p.act = { name: 'powerUp', t: G.T }", gap = '4', n = '9', side = '1'] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await open(browser, 640, 420, { q: `?crown2=1&champ=${champ}`, quality: 'low' });
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 6; k++) await frames(page, 30);
await page.evaluate(async side => {
  const { G } = window.__fb, C = await import('/src/render/camera.js'), stats = await import('/src/champions/stats.js'), army = await import('/src/core/sim/army.js');
  const p = G.player; window.__face0 = p.face || 0; if (p.mounted && !window.__keepMount) army.dismount(p, false); G.teams[p.ti].lvl = 7; stats.applyChamp(p); p.hp = p.max;
  for (const s of G.teams) if (s) s.thinkT = 1e9;
  for (const u of G.units) if (u !== p && Math.hypot(u.x - p.x, u.z - p.z) < 9) { u.hidden = true; u.x += 60; } // (a clear view)
  document.querySelectorAll('#hud,#battleHud,.hud,#btnRow,#joy').forEach(e => (e.style.visibility = 'hidden'));
  window.__camFn = (cam, t) => { const a = (window.__face0 || 0) + Math.PI / 2 * +side, d = 6.2; cam.position.set(t.x + Math.sin(a) * d, (t.y || 0) + 2.2, t.z + Math.cos(a) * d); cam.lookAt(t.x, (t.y || 0) + 1.4, t.z); };
  C.introCam.on = window.__camFn; window.__C = C;
}, side);
await frames(page, 10);
await page.evaluate(`(async () => { const { G } = window.__fb; const p = G.player; ${start} })()`);
const dir = '/tmp/pv'; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir);
for (let i = 0; i < +n; i++) { if (process.env.SHOT) await page.evaluate(`(async () => { const { G } = window.__fb; const p = G.player; const i = ${i}; ${process.env.SHOT} })()`); await page.evaluate(() => { window.__C.introCam.on = window.__camFn; }); await frames(page, +gap); await page.screenshot({ path: `${dir}/${i}.jpg`, type: 'jpeg', quality: 70, clip: { x: 170, y: 40, width: 300, height: 360 } }); }
execSync(`ffmpeg -y -loglevel error -i ${dir}/%d.jpg -vf "scale=260:-1,tile=${Math.min(+n, 6)}x${Math.ceil(+n / 6)}" -frames:v 1 ${out}`);
await browser.close(); console.log('pose', out);
