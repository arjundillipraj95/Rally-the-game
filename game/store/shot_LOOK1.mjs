// LOOK1 pictures: node store/shot_LOOK1.mjs <far|scene> [bot ...]; PORT, Q (quality), OUT
import { chromium } from 'playwright';
const PORT = process.env.PORT || 8766, Q = process.env.Q || 'high', OUT = process.env.OUT || '/tmp/look1', what = process.argv[2] || 'scene', bots = process.argv.slice(3);
import { mkdirSync } from 'fs'; mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
for (const bot of bots.length ? bots : ['titus']) {
  const p = await b.newPage({ viewport: { width: 851, height: 393 }, deviceScaleFactor: 1.4, hasTouch: true, isMobile: true }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.route('**accounts.google**', r => r.abort());
  await p.addInitScript(q => { localStorage.setItem('rally-quality', q); localStorage.setItem('rally-tutorial-done', '1'); window.__testSheet = true; window.__raf = []; window.__t = 0;
    let s = 777; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    window.requestAnimationFrame = c => { window.__raf.push(c); return window.__raf.length; }; window.__frame = (n = 1, dt = 1000 / 30) => { for (let i = 0; i < n; i++) { window.__t += dt; const q = window.__raf; window.__raf = []; q.forEach(c => c(window.__t)); } }; }, Q);
  await p.goto(`http://127.0.0.1:${PORT}/?crown2=1&roles=1&champ=titus&botchamp=${bot}`); await p.waitForFunction(() => window.__fb && window.__fb.G); await p.evaluate(() => window.__frame(3)); await p.waitForTimeout(1500);
  await p.evaluate(() => { document.querySelector('#segMode button[data-v="crown"]').click(); document.getElementById('goBtn').click(); });
  for (let k = 0; k < 200 && (await p.evaluate(() => window.__fb.G.state)) !== 'play'; k++) await p.evaluate(() => { window.__noRender = true; window.__frame(5); });
  const shot = n => p.screenshot({ path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 90 }), go = (n, last = 1) => p.evaluate(([n, last]) => { window.__noRender = true; window.__frame(n); window.__noRender = false; window.__frame(last); }, [n, last]);
  if (what === 'far') {
    await p.evaluate(async () => { const F = window.__fb, G = F.G, C = await import('/src/render/camera.js'), cfg = await import('/src/config.js'), f = G.layout.fields[0], P = G.player; for (const k in cfg.QUALITY.full) cfg.QUALITY.full[k] = 0;
      for (const s of G.teams) if (s) s.thinkT = 1e9; P.x = f.x; P.z = f.z; P.max = P.hp = 9e4; const y = C.cam.yaw, fx = Math.sin(y), fz = Math.cos(y), e = G.teams.findIndex((t, i) => t.active && i !== G.myTi && G.ALLY[i % 4] !== G.ALLY[G.myTi % 4]);
      const us = []; ['foot', 'arch', 'sword'].forEach((k, j) => { for (let n = 0; n < 4; n++) { const s = (j - 1) * 5 + n - 1.5, u = F.mkUnit(e, 0, 0, k); us.push([u, P.x + fx * 7 - fz * s, P.z + fz * 7 + fx * s, y + Math.PI + n * .7]); } });
      window.__fix = () => { P.x = f.x; P.z = f.z; for (const [u, x, z, a] of us) { u.x = x; u.z = z; u.face = a; u.vx = Math.sin(a) * 3; u.vz = Math.cos(a) * 3; u.hp = u.max; u.dead = false; } }; });
    for (let k = 0; k < 40; k++) await p.evaluate(k => { window.__fix(); window.__noRender = k < 38; window.__frame(1); }, k);
    await p.evaluate(() => { window.__fix(); window.__noRender = false; window.__frame(1); }); await shot(`far_${bot}`);
    console.log(bot, await p.evaluate(async () => { const { scene } = await import('/src/render/scene.js'); const o = []; scene.traverse(m => { if (m.isInstancedMesh && m.count && m.count < 13 && m.geometry.attributes.position.count > 1000) o.push(m.count + ':' + [].concat(m.material).map(x => x.name + ' ' + x.color.getHexString() + ' map' + !!(x.map && x.map.image) + ' g' + m.geometry.groups.length + (m.instanceColor ? ' IC' : '')).join(' / ') + ' nrm ' + [0, 1, 2, 3, 4, 5].map(i => m.geometry.attributes.normal.array[i].toFixed(1))); }); return o.join('\n '); }));
  } else {
    await go(40, 3); await shot('start');
    await p.evaluate(() => { const F = window.__fb, G = F.G, f = G.layout.fields[0], ax = Math.cos(f.a || 0), az = Math.sin(f.a || 0), at = [[f.x - ax * 6, f.z - az * 6], [f.x + ax * 6, f.z + az * 6], [f.x - az * 25, f.z + ax * 25], [f.x + az * 25, f.z - ax * 25]];
      for (let i = 0; i < 4; i++) { const [cx, cz] = at[i], l = G.teams[i].leader; l.x = cx; l.z = cz; for (let n = 0; n < 30; n++) { const r = 2 + (n >> 3) * 1.4, q = (n & 7) / 8 * 6.283; F.mkUnit(i, cx + Math.cos(q) * r, cz + Math.sin(q) * r, n % 10 < 7 ? 'foot' : 'arch'); } } G.player.x = f.x; G.player.z = f.z; G.player.max = G.player.hp = 9e4; });
    await go(35, 3); await shot('fight1'); await go(45, 3); await shot('fight2');
  }
  await p.close();
}
await b.close();
