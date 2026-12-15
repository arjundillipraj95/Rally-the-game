// (Arjun 15 Dec) Otho's back: close shots round him in his crossbow stance, phone 851x393, to /tmp/o10/<tag>/.
// Usage (from game/): node store/shot_OTHO10.mjs <tag>
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'fs';
import { open, frames } from './stage.mjs';
const tag = process.argv[2] || 'now', dir = `/tmp/o10/${tag}`; mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=otho', quality: 'high' }), errs = [];
page.on('pageerror', e => errs.push(e.message));
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
await page.evaluate(() => { const { G } = window.__fb; for (const u of G.units) if (!u.leader && Math.hypot(u.x - G.player.x, u.z - G.player.z) < 14) u.x += 300; });
const close = (a, d, h) => page.evaluate(async ([a, d, h]) => { const S = await import('/src/render/scene.js'), W = await import('/src/core/world.js'), me = window.__fb.G.player;
  const y = W.groundY(me.x, me.z); S.camera.position.set(me.x + Math.sin(me.face + a) * d, y + h, me.z + Math.cos(me.face + a) * d); S.camera.lookAt(me.x, y + 1.0, me.z); S.renderer.render(S.scene, S.camera); return S.canvas.toDataURL('image/png'); }, [a, d, h]);
await frames(page, 20);
for (const [n, a, d, h] of [['back', Math.PI, 3, 1.8], ['backclose', Math.PI, 1.9, 1.3], ['backhigh', Math.PI, 5, 4], ['backleft', Math.PI * .75, 3, 1.8], ['backright', -Math.PI * .75, 3, 1.8], ['left', Math.PI / 2, 3, 1.6], ['right', -Math.PI / 2, 3, 1.6], ['front', 0, 3, 1.6]])
  writeFileSync(`${dir}/${n}.png`, Buffer.from((await close(a, d, h)).split(',')[1], 'base64'));
await frames(page, 2); await page.screenshot({ path: `${dir}/page.png` });
console.log('errors', errs.slice(0, 3)); await browser.close();
