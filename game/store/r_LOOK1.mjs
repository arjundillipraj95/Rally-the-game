// LOOK1: every far figure is whole and coloured, walks, and Shield's label sits under its button. node store/r_LOOK1.mjs
import { chromium } from 'playwright'; import { open } from './stage.mjs';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0;
const ok = (c, t) => { console.log((c ? 'PASS ' : 'FAIL ') + t); if (!c) bad++; };
const p = await open(b, 851, 393, { q: '?crown2=1&roles=1&champ=titus&botchamp=devi', quality: 'medium' }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.waitForTimeout(3000); await p.evaluate(() => { document.querySelector('#segMode button[data-v="crown"]').click(); document.getElementById('goBtn').click(); });
for (let k = 0; k < 200 && (await p.evaluate(() => window.__fb.G.state)) !== 'play'; k++) await p.evaluate(() => window.__frame(5));
const lum = await p.evaluate(async () => { const { SRC } = await import('/src/render/heroload.js'), o = {}, c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d', { willReadFrequently: true });
  for (const k of ['spearLod', 'archLod', 'swordLod', 'cholaLod', 'autoLod', 'fabriLod']) { const m = SRC[k].mats(0xffffff); let v = 0; for (const q of m) { x.drawImage(q.map.image, 0, 0, 32, 32); const d = x.getImageData(0, 0, 32, 32).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; v = Math.max(v, s / 3072); }
    const g = SRC[k].geo.attributes.position; let head = 0; for (let i = 0; i < g.count; i++) if (g.getY(i) > .55 && Math.abs(g.getX(i)) < .16) head++; o[k] = [Math.round(v), head]; } return o; });
for (const k in lum) ok(lum[k][0] > 25 && lum[k][1] > 20, `${k}: brightness ${lum[k][0]}, head points ${lum[k][1]}`);
const w = await p.evaluate(async () => { const F = window.__fb, G = F.G, cfg = await import('/src/config.js'), S = await import('/src/render/scene.js'); for (const k in cfg.QUALITY.full) cfg.QUALITY.full[k] = 0; const C = await import('/src/render/camera.js'), P = G.player, y = C.cam.yaw, u = F.mkUnit(1, 0, 0, 'foot'); const out = [];
  for (let i = 0; i < 24; i++) { u.x = P.x + Math.sin(y) * 6 + i * .1; u.z = P.z + Math.cos(y) * 6; u.vx = 3; u.vz = 0; u.stun = 1; window.__frame(1); { const a = u._wp ?? 0, n = out.length ? out[out.length - 1] : [0, 0, a]; let d = a - n[2]; if (d < 0) d += Math.PI * 2; out.push([n[0] + d, u._wa || 0, a]); }; } return out; });
ok(w[23][0] - w[12][0] > 1 && w[23][1] > .5, `far soldier strides (${(w[23][0] - w[12][0]).toFixed(1)} rad over 1.1 m, share ${w[23][1].toFixed(2)})`);
const l = await p.evaluate(() => { const r = e => e.getBoundingClientRect(), B = document.getElementById('ab2'), a = r(B.querySelector('.abL')), c = r(B.querySelector('.abC')); return a.top >= c.bottom; }); ok(l, 'Shield label clear of "Lv 5"');
ok(!errs.length, 'no page errors ' + errs.slice(0, 2)); await b.close(); console.log(bad ? 'FAILED ' + bad : 'ALL PASS'); process.exit(bad ? 1 : 0);
