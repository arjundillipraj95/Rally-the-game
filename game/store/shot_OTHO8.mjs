// (Arjun 10 Dec) Otho close up, phone 851x393, to /tmp/o8/: his crossbow stance from the front-left and the side,
// and mid-shot. Run from game/.
import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
import { open, frames } from './stage.mjs';
mkdirSync('/tmp/o8', { recursive: true });
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=otho', quality: 'low' }), errs = [];
page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) errs.push(m.text().slice(0, 300)); });
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
await page.evaluate(async () => { const { G } = window.__fb, me = G.player, nav = await import('/src/core/nav.js');
  const h = G.holds.filter(q => q.kind === 'castle').sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0], a0 = Math.atan2(me.z - h.z, me.x - h.x);
  for (let d = 16; d < 40; d += 2) { const x = h.x + Math.cos(a0) * d, z = h.z + Math.sin(a0) * d; if (nav.walkable(x, z)) { me.x = x; me.z = z; break; } }
  for (const u of G.units) if (!u.leader && Math.hypot(u.x - G.player.x, u.z - G.player.z) < 14) u.x += 300;
 });
// a close camera: after the game's own frame, the camera is put at angle `a` round him, 3.2 m off, and the scene drawn again
const close = (n, a) => page.evaluate(async ([n, a]) => { const S = await import('/src/render/scene.js'), W = await import('/src/core/world.js'), me = window.__fb.G.player;
  { const y = (window.__camDbg ? window.__camDbg.L[1] - 1.2 : W.groundY(me.x, me.z)); S.camera.position.set(me.x + Math.sin(me.face + a) * 3.2, y + 1.7, me.z + Math.cos(me.face + a) * 3.2); S.camera.lookAt(me.x, y + 1.1, me.z); S.renderer.render(S.scene, S.camera); return S.canvas.toDataURL('image/png'); } }, [n, a]);
import { writeFileSync } from 'fs';
const save = (n, d) => writeFileSync(`/tmp/o8/${n}.png`, Buffer.from(d.split(',')[1], 'base64'));
await frames(page, 20);
for (const [n, a] of [['front', .6], ['side', -Math.PI / 2], ['back', Math.PI]]) save(n, await close(n, a));
await page.evaluate(() => { const me = window.__fb.G.player; me.swing = .38; me.swingKind = 8; me.lastSwingT = window.__fb.G.T; });
await frames(page, 2); save('shot', await close('shot', .5));
await page.screenshot({ path: '/tmp/o8/page.png' }); console.log('xb', await page.evaluate(async () => { const H = await import('/src/render/heroes.js'), me = window.__fb.G.player, h = H.heroDbg(me); if (!h) return 'no h'; const b = h.R.xbow; if (!b) return 'no xbow ' + Object.keys(h.R).join(','); b.updateWorldMatrix(true, false); const e = b.matrixWorld.elements, z = { toArray: () => [e[8], e[9], e[10]] }, p = { toArray: () => [e[12], e[13], e[14]] }; return JSON.stringify({ z: z.toArray().map(v => +v.toFixed(2)), face: [Math.sin(me.face).toFixed(2), Math.cos(me.face).toFixed(2)], vis: b.visible, p: p.toArray().map(v => +v.toFixed(2)), me: [me.x.toFixed(2), me.z.toFixed(2)], kids: b.children.length, keys: Object.keys(h.R).join(','), mx: !!h.R.mx, pf: JSON.stringify(me.posefx) }); }));
console.log('pose', JSON.stringify(await page.evaluate(() => { const p = window.__fb.G.player; return [p.posefx, p.x, p.z, p.face, p.y, window.__fb.G.state]; }))); console.log('errors', errs.slice(0, 3)); await browser.close();
