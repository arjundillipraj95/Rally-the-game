// HAND2 (dev): a champion's hands close up, standing: in battle, or on the home screen (third argument 'home').
// Rows: right hand, left hand (4 views each), and the whole champion from front and back. Needs the dev server.
// node store/shot_HAND2.mjs <champ> <out.png> [home]
import { chromium } from 'playwright';
import { writeFileSync } from 'fs';
import { open, frames } from './stage.mjs';
const [id = 'titus', out = '/tmp/hand2.png', where = 'battle'] = process.argv.slice(2), home = where === 'home';
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let page;
if (home) { page = await browser.newPage({ viewport: { width: 851, height: 393 } }); await page.goto(`http://127.0.0.1:8766/?fresh=1&champ=${id}`); await page.waitForTimeout(8000); }
else {
  page = await open(browser, 851, 393, { q: `?crown2=1&champ=${id}`, quality: 'high' });
  await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
  for (let k = 0; k < 20 && (await page.evaluate(() => window.__fb.G.T)) < 6; k++) await frames(page, 30);
  await page.evaluate(() => { const { G } = window.__fb; for (const u of G.units) if (u !== G.player && Math.hypot(u.x - G.player.x, u.z - G.player.z) < 14) u.x += 300; });
  await frames(page, 20);
}
const url = await page.evaluate(async ([home, HD]) => {
  const S = await import('/src/render/scene.js'), G = window.__fb.G, me = home ? G.units.find(u => u.demo && u.kind === 'captain') : G.player, R = window.__live.get(me).R;
  const V3 = S.camera.position.constructor, THREE = { Vector3: V3, Vector2: S.camera.position.constructor }, W = 1200, H = 600, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d');
  const cam = S.camera.clone(); cam.fov = 28; cam.near = .05; cam.far = 50; const f = new THREE.Vector3(Math.sin(me.face), 0, Math.cos(me.face)), l = new THREE.Vector3(f.z, 0, -f.x), up = new THREE.Vector3(0, 1, 0);
  const shot = (at, dir, d, x, y, w) => { cam.aspect = 1; cam.updateProjectionMatrix(); cam.position.copy(at).addScaledVector(dir.clone().normalize(), d); cam.lookAt(at);
    S.renderer.setSize(w, w, false); S.renderer.render(S.scene, cam); ctx.drawImage(S.canvas, 0, 0, S.canvas.width, S.canvas.height, x, y, w, w); };
  const keep = S.renderer.getSize({ set(x, y) { this.x = x; this.y = y; return this; } });
  R.root.updateMatrixWorld(true);
  ['RightHand', 'LeftHand'].forEach((n, row) => { const h = R.mx[n].getWorldPosition(new THREE.Vector3()), side = n[0] === 'R' ? l.clone().negate() : l.clone();
    [f, side, up.clone().add(f.clone().multiplyScalar(.3)), f.clone().negate().add(side.clone().multiplyScalar(.6))].forEach((v, i) => shot(h, v, HD, i * 240, row * 300, 240)); });
  const mid = new THREE.Vector3(me.x, R.mx.Hips.getWorldPosition(new THREE.Vector3()).y, me.z); shot(mid, f.clone().add(l.clone().multiplyScalar(-.5)).add(up.clone().multiplyScalar(.2)), 4.2, 960, 0, 240); shot(mid, f.clone().negate().add(l.clone().multiplyScalar(.5)).add(up.clone().multiplyScalar(.2)), 4.2, 960, 300, 240);
  S.renderer.setSize(keep.x, keep.y, false); return cv.toDataURL('image/png');
}, [home, +(process.env.HD || .9)]); // (env HD: how far the hand views stand off, m)
writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); await browser.close();
