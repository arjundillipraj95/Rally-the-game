// READ1: what is the big see-through blue shape on the left while marching? Raycast through that part of the screen.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=titus', quality: 'high' });
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
for (let k = 0; k < 60 && (await page.evaluate(() => window.__fb.G.T)) < 25; k++) await frames(page, 30);
for (let k = 0; k < 120; k++) await page.evaluate(() => window.__fb.step(1, 1 / 30, { wx: 0, wz: 1, mag: 1 }));
await frames(page, 8);
const hits = await page.evaluate(async () => {
  const R = await import('/src/render/scene.js'), cam = R.camera.position, out = [];
  R.scene.traverse(o => {
    if (!o.isMesh || !o.visible || !o.material) return; const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!m.transparent || !m.color) return; const c = m.color; if (!(c.b > c.r + .1)) return;
    const wp = o.getWorldPosition(o.position.clone()); o.geometry.computeBoundingSphere && o.geometry.computeBoundingSphere();
    const rad = (o.geometry.boundingSphere ? o.geometry.boundingSphere.radius : 0) * Math.max(o.scale.x, o.scale.y, o.scale.z);
    const d = wp.distanceTo(cam); if (d - rad > 30) return;
    const path = []; let q = o; while (q && path.length < 4) { path.push(q.name || q.type); q = q.parent; }
    out.push({ d: +d.toFixed(1), rad: +rad.toFixed(1), col: c.getHexString(), op: m.opacity, geo: o.geometry.type, path: path.join(' < '), ud: JSON.stringify(o.userData).slice(0, 80) });
  });
  return out.sort((a, b) => a.d - b.d).slice(0, 12);
});

await page.screenshot({ path: '/tmp/read/probe.png' });
await page.evaluate(() => { for (const c of document.querySelectorAll('canvas')) if (!c.getContext || c.width < 900 || true) c.dataset.keep = '1'; document.querySelectorAll('canvas').forEach((c, i) => { if (i > 0) c.style.visibility = 'hidden'; }); document.querySelectorAll('body > div').forEach(d => d.style.visibility = 'hidden'); window.__frame(2); });
await page.screenshot({ path: '/tmp/read/probe-3d-only.png' });
console.log('canvases', await page.evaluate(() => [...document.querySelectorAll('canvas')].map(c => c.id || c.className || 'c').join(',')));
await browser.close();
