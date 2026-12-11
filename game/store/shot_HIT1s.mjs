// HIT1 quick look (~1 min): fires Titus's slash, bash and Ram sparks at a fixed spot in front of him, then 1-6 frames on, to /tmp/hit1s/.
// (shot_HIT1.mjs plays the real blows; this one only shows how the sparks and the red tint look at 851x393.) Run from game/.
import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
import { open } from './stage.mjs';
const OUT = '/tmp/hit1s/'; mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=titus&botchamp=titus', quality: 'high' });
const errs = []; page.on('pageerror', e => errs.push(String(e)));
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn');
const run = n => page.evaluate(n => window.__frame(n), n);
for (let k = 0; k < 60 && (await page.evaluate(() => window.__fb.G.state)) !== 'play'; k++) await run(10);
await run(150);
await page.evaluate(async () => { const st = { bus: window.__on.bus }, p = window.__fb.G.player, C = await import('/src/render/camera.js');
  for (const s of window.__fb.G.teams) if (s) s.thinkT = 1e9;
  if (p.mounted) (await import('/src/core/sim.js')).dismount(p, false);
  window.__p = p; window.__bus = st.bus; window.__yaw = C.cam.yaw; });
const shots = async name => { for (const [k, n] of [[1, 1], [2, 2], [3, 3], [4, 5]]) { await run(n); await page.screenshot({ path: `${OUT}${name}_${k}.png` }); } };
const at = (d, s) => page.evaluate(([d, s]) => { const p = window.__p, f = window.__yaw + Math.PI; /* the camera looks along yaw: out in front of it = away from the camera */ return [p.x + Math.sin(window.__fb.G.player.face) * d + Math.cos(window.__fb.G.player.face) * s, p.z + Math.cos(window.__fb.G.player.face) * d - Math.sin(window.__fb.G.player.face) * s]; }, [d, s]);
for (const [name, hit] of [['slash', 'slash'], ['bash', 'bash'], ['clang', 'clang']]) {
  await run(30);
  await page.evaluate(([hit]) => { const p = window.__p, a = p.face; window.__bus.emit('spark', { x: p.x + Math.sin(a) * 1.5, y: p.y + 1.3, z: p.z + Math.cos(a) * 1.5, c: '#fff', n: 5, hit, by: p.ti, ang: a }); }, [hit]);
  await shots(name);
}
console.log('made', JSON.stringify(await page.evaluate(() => window.__hitsparks)), errs.length ? errs.join('\n') : 'no errors');
await browser.close();
