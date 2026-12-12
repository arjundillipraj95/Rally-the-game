// HIT3 quick look: every champion's hit shapes (config/hitfx.js) at a fixed spot in front of him, 1-6 frames on, to /tmp/hit3/<champ>_<kind>_<n>.png.
// Run from game/: node store/shot_HIT3.mjs [champ ...]
// (shot_HIT1.mjs plays the real blows; this one only shows how the shapes and the red tint look at 851x393.) Run from game/.
import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
import { open } from './stage.mjs';
const OUT = '/tmp/hit3/'; mkdirSync(OUT, { recursive: true });
const KINDS = { titus: ['slash', 'bash', 'clang', 'ram'], devi: ['arrow', 'pierce', 'volley'], sigrun: ['slash', 'bash', 'claw', 'bite', 'rage'], hrolf: ['slash', 'bash'], otho: ['bolt', 'mbolt', 'slash'] };
const CH = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(KINDS);
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const errs = [];
for (const ch of CH) {
const page = await open(browser, 851, 393, { q: `?crown2=1&champ=${ch}&botchamp=titus`, quality: 'high' });
page.on('pageerror', e => errs.push(String(e)));
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn');
const run = n => page.evaluate(n => { for (let i = 0; i < n; i++) { window.__frame(1); if (window.__hold) window.__hold(); } }, n);
for (let k = 0; k < 60 && (await page.evaluate(() => window.__fb.G.state)) !== 'play'; k++) await run(10);
await run(150);
await page.evaluate(async () => { // (the same stage as shot_HIT1: Titus turned side-on to the camera, an enemy soldier held just in front of him)
  const F = window.__fb, G = F.G, sim = await import('/src/core/sim.js'), p = G.player, me = G.myTi, C = await import('/src/render/camera.js');
  for (const s of G.teams) if (s) s.thinkT = 1e9;
  if (p.mounted) sim.dismount(p, false); p.vx = p.vz = 0; p.marchT = 0; p.face = C.cam.yaw + 1.15;
  const e = G.teams.findIndex((t, i) => t.active && i !== me && G.ALLY[i % 4] !== G.ALLY[me % 4]);
  const x = p.x + Math.sin(p.face) * 1.6, z = p.z + Math.cos(p.face) * 1.6, f = sim.mkUnit(e, x, z, 'arch'); f.face = p.face + Math.PI; f.hp = f.max = 5000; f.thinkT = 1e9;
  window.__p = p; window.__foe = f; window.__bus = window.__on.bus; window.__hold = () => { f.x = x; f.z = z; f.vx = f.vz = 0; };
});
const shots = async name => { for (const [k, n] of [[1, 1], [2, 2], [3, 3], [4, 5]]) { await run(n); await page.screenshot({ path: `${OUT}${name}_${k}.png` }); } };
// const at = (d, s) => page.evaluate(([d, s]) => { const p = window.__p, f = window.__yaw + Math.PI; /* the camera looks along yaw: out in front of it = away from the camera */ return [p.x + Math.sin(window.__fb.G.player.face) * d + Math.cos(window.__fb.G.player.face) * s, p.z + Math.cos(window.__fb.G.player.face) * d - Math.sin(window.__fb.G.player.face) * s]; }, [d, s]);
for (const name of KINDS[ch]) { const hit = name;
  await run(30);
  await page.evaluate(([hit]) => { const p = window.__p, a = p.face, f = window.__foe, x = f.x - Math.sin(a) * .35, z = f.z - Math.cos(a) * .35;
    if (f && hit !== 'clang') f.flash = 1;
    const wolf = hit === 'claw' || hit === 'bite'; if (wolf) p.mounted = true; if (hit === 'rage') p.rage = { until: window.__fb.G.T + 5, d: {} };
    if (hit === 'ram' && f) window.__bus.emit('fxmsg', { k: 'fxramhit', u: f, a: p });
    else window.__bus.emit('spark', { x, y: (f.y || 0) + 1.2, z, c: '#fff', n: 5, hit: wolf ? (hit === 'bite' ? 'bash' : 'slash') : hit === 'rage' ? 'slash' : hit, by: p.ti, ang: a });
    p.mounted = false; p.rage = null; }, [hit]);
  await shots(ch + '_' + name);
}
await page.close();
}
console.log('made', CH.join(' '), errs.length ? errs.join('\n') : 'no errors');
await browser.close();
