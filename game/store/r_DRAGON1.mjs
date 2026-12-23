// DRAGON1 (first part): the god dragon's four arrivals (render/arrive.js) on their own page (?arrivals): each runs its five
// seconds without a fault, the dragon stands whole at the end, the ice is broken, the lake is gone, and nothing is left
// behind when it ends; what it costs to draw. BASE=http://... tests another server (a build).
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://127.0.0.1:8766/', dev = !process.env.BASE, b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const p = await b.newPage({ viewport: { width: 420, height: 200 } }), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load|WebSocket/.test(m.text()) && errs.push(m.text().slice(0, 300)));
await p.addInitScript(() => { localStorage.setItem('rally-quality', 'low'); localStorage.setItem('rally-tutorial-done', '1'); window.__raf = []; window.__t = 0; window.requestAnimationFrame = cb => { window.__raf.push(cb); return window.__raf.length; }; window.__frame = (n = 1, dt = 1000 / 30) => { for (let i = 0; i < n; i++) { window.__t += dt; const q = window.__raf; window.__raf = []; q.forEach(cb => cb(window.__t)); } }; });
await p.goto(base + '?arrivals'); await p.waitForSelector('#arrGate button'); await p.evaluate(() => window.__frame(2)); await p.click('#arrGate button'); await p.waitForTimeout(4000); await p.evaluate(() => window.__frame(3));
if (dev) {
  for (const [c, n] of [[1, 'Ash'], [0, 'Marina'], [2, 'Onyx'], [3, 'Skye']]) {
    await p.click(`#arrBar [data-c="${c}"]`);
    const r = await p.evaluate(async () => { const A = await import('/src/render/arrive.js'), M = await import('/src/render/mountain.js'), S = await import('/src/render/scene.js'), a = A.arrival(), o = { calls: 0, tris: 0, god: a.c }; const T0 = window.__fb.G.T;
      while (a.t < 6) { window.__frame(1); o.calls = Math.max(o.calls, S.renderer.info.render.calls); o.tris = Math.max(o.tris, S.renderer.info.render.triangles); if (o.broke == null && !M.summit.ice) o.broke = +a.t.toFixed(2); if (o.whole == null && a.show.on && (a.show.lo ?? -99) < 0 && (a.show.hi ?? 999) > 20 && !(a.show.dark > .01) && !(a.show.stone > .01)) o.whole = +a.t.toFixed(2); }
      o.done = Object.keys(a.done); o.show = a.show; o.ice = M.summit.ice; o.tint = S.TINT.k; o.clock = window.__fb.G.T - T0; return o; });
    ok(r.god === c && r.broke >= 1 && r.broke <= 2.9 && !r.ice, `${n}: the ice breaks at ${r.broke} s`);
    ok(r.whole >= 3.1 && r.whole <= 4.7, `${n}: the dragon stands whole at ${r.whole} s, in its own colours`);
    ok(['break', 'roar', 'wingsnd', 'feet'].every(k => r.done.includes(k)), `${n}: break, wings, roar and feet each once`);
    ok(r.calls < 260 && r.tris < 700000, `${n}: at most ${r.calls} draws, ${Math.round(r.tris / 1000)}k triangles in a frame (low)`);
  }
  const e = await p.evaluate(async () => { const A = await import('/src/render/arrive.js'), M = await import('/src/render/mountain.js'), S = await import('/src/render/scene.js'); A.endArrival(); return { a: A.arrival(), s: { ...M.summit }, k: S.TINT.k, f: S.TINT.flash }; });
  ok(!e.a && e.s.ice && e.s.beam && e.s.lakeR == null && e.s.level == null && !e.k && !e.f, 'ended, the summit and the sky are as they were');
} else { await p.evaluate(() => window.__frame(150)); ok(await p.evaluate(() => document.querySelectorAll('#arrBar button').length === 6), 'the built page runs'); await p.screenshot({ path: '/tmp/built.jpg', type: 'jpeg', timeout: 90000 }); }
ok(!errs.length, `no errors (${errs.slice(0, 3).join(' | ')})`);
await b.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
