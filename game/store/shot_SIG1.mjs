// SIG1 look: Hrolf's one horn (Last Round's chug at its beats, the toast) and Sigrun's long axe (standing, mid-swing, on the
// wolf), in battle: the play camera and close from the front and the side. node store/shot_SIG1.mjs [outdir]
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'fs';
import { open, frames } from './stage.mjs';
const dir = process.argv[2] || '/tmp/sig1', only = process.argv[3]; mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const SETS = { hrolf: [['chug', .12], ['chug', .32], ['chug', .7], ['belch', .25], ['toast', .5], ['mounted'], ['belch', .25], ['chug', .7], ['toast', .5]],
  sigrun: [['idle'], ['swing', 1], ['swing', 3], ['swing', 5], ['swing', 8], ['chop', 6], ['chop', 10], ['mounted'], ['idle'], ['roar', .5]] };
for (const id of Object.keys(SETS)) { if (only && only !== id) continue;
  const p = await open(b, 851, 393, { q: `?crown2=1&champ=${id}`, quality: 'high' });
  await p.click('#segMode button[data-v="crown"]'); await p.click('#goBtn'); await frames(p, 20);
  for (let k = 0; k < 20 && (await p.evaluate(() => window.__fb.G.T)) < 6; k++) await frames(p, 30);
  await p.evaluate(async () => { const { G } = window.__fb, A = await import('/src/core/sim/army.js'); for (const u of G.units) if (u !== G.player && Math.hypot(u.x - G.player.x, u.z - G.player.z) < 14) u.x += 300; if (G.player.mounted) A.dismount(G.player, false); });
  await frames(p, 30); let n = 0, seat = 'foot';
  for (const [nm, at] of SETS[id]) {
    if (nm === 'mounted') { seat = 'mount'; await p.evaluate(async () => { const { G } = window.__fb, A = await import('/src/core/sim/army.js'); G.player.posefx = null; G.player.swing = null; const m = G.player, h = { id: ++G.horseN, x: m.x, z: m.z, face: 0, state: 'coming', rider: m, t: 0, spd: 0, ti: m.ti, fall: 1 }; G.horses.push(h); A.mountUp(m, h); }); await frames(p, 30); continue; }
    await p.evaluate(async ([nm, at]) => { const { G } = window.__fb, u = G.player; u.posefx = null; u.act = null;
      if (nm === 'swing' || nm === 'chop') { const M = await import('/src/core/sim/melee.js'); window.__frame(20); u.swing = null; u.combo = nm === 'chop' ? 2 : 0; u.cd = 0; M.startSwing(u, null); window.__frame(at); }
      else if (nm !== 'idle') { u.posefx = { name: nm, t: G.T - at, until: G.T + 9 }; window.__frame(1, .001); u.posefx && (u.posefx.t = G.T - at); window.__frame(1, .001); } }, [nm, at]);
    const f = `${dir}/${id}_${String(n++).padStart(2, '0')}_${seat}_${nm}${at ?? ''}`;
    await p.screenshot({ path: f + '.png' });
    const url = await p.evaluate(async () => { const S = await import('/src/render/scene.js'), G = window.__fb.G, me = G.player, R = window.__live.get(me).R, V = S.camera.position.constructor, cv = document.createElement('canvas'); cv.width = 1200; cv.height = 400; const ctx = cv.getContext('2d');
      const cam = S.camera.clone(); cam.fov = 28; cam.near = .05; cam.far = 80; cam.aspect = 1; cam.updateProjectionMatrix(); const f = new V(Math.sin(me.face), 0, Math.cos(me.face)), l = new V(f.z, 0, -f.x), up = new V(0, 1, 0);
      const keep = S.renderer.getSize({ set(x, y) { this.x = x; this.y = y; return this; } }), mid = R.mx.Spine2.getWorldPosition(new V()), d = me.mounted ? 8.5 : 6; S.renderer.setSize(400, 400, false);
      [f, l.clone().negate(), f.clone().negate().add(l.clone().multiplyScalar(-.6))].forEach((v, i) => { cam.position.copy(mid).addScaledVector(v.clone().addScaledVector(up, .12).normalize(), d); cam.lookAt(mid); S.renderer.render(S.scene, cam); ctx.drawImage(S.canvas, 0, 0, S.canvas.width, S.canvas.height, i * 400, 0, 400, 400); });
      S.renderer.setSize(keep.x, keep.y, false); return cv.toDataURL('image/jpeg', .85); });
    writeFileSync(f + '_close.jpg', Buffer.from(url.split(',')[1], 'base64'));
  }
  await p.close();
}
await b.close();
