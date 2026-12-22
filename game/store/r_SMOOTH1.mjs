// SMOOTH1: the staged big fight (4 x 40 men, ~340 on the field) on a slow-phone profile (CPU 4x, Low, 851x393).
// Prints ms a frame (rules + drawing, WebGL calls left out) and the shaders built after play starts.
// node store/r_SMOOTH1.mjs [prof] [high] ; CHECK=1 fails when over the card's targets. Seeded, so runs compare.
import { chromium } from 'playwright';
const A = process.argv.slice(2), Q = A.includes('high') ? 'high' : 'low';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 851, height: 393 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(q => {
  localStorage.setItem('rally-quality', q); localStorage.setItem('rally-tutorial-done', '1'); window.__testSheet = true; window.__raf = []; window.__t = 0; window.__L = [];
  let s = 12345; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  window.requestAnimationFrame = c => { window.__raf.push(c); return window.__raf.length; };
  window.__frame = (n = 1, dt = 1000 / 30) => { for (let i = 0; i < n; i++) { window.__t += dt; const q = window.__raf; window.__raf = []; q.forEach(c => c(window.__t)); } };
  const l = WebGL2RenderingContext.prototype.linkProgram; WebGL2RenderingContext.prototype.linkProgram = function (x) { const f = window.__fb; window.__L.push(f && f.G.state === 'play' ? +f.G.T.toFixed(1) : -1); return l.call(this, x); };
}, Q);
await p.goto(`http://127.0.0.1:${process.env.PORT || 8766}/?crown2=1&roles=1&champ=titus`);
await p.waitForFunction(() => window.__fb && window.__fb.G, null, { timeout: 90000 }); await p.evaluate(() => window.__frame(3));
await p.route('**accounts.google**', r => r.abort()); await p.waitForTimeout(process.env.WARM ? +process.env.WARM : 9000); // (the menu's warm-up)
await p.evaluate(() => { document.querySelector('#segMode button[data-v="crown"]').click(); document.getElementById('goBtn').click(); });
for (let k = 0; k < 300 && (await p.evaluate(() => window.__fb.G.state)) !== 'play'; k++) { await p.evaluate(() => window.__frame(3)); await p.waitForTimeout(20); }
await p.evaluate(() => window.__frame(30));
await p.evaluate(() => { const F = window.__fb, G = F.G, f = G.layout.fields[0], ax = Math.cos(f.a || 0), az = Math.sin(f.a || 0), at = [[f.x - ax * 6, f.z - az * 6], [f.x + ax * 6, f.z + az * 6], [f.x - az * 25, f.z + ax * 25], [f.x + az * 25, f.z - ax * 25]];
  for (let i = 0; i < 4; i++) { const [cx, cz] = at[i], l = G.teams[i].leader; l.x = cx; l.z = cz; for (let n = 0; n < 40; n++) { const r = 2 + (n >> 3) * 1.4, q = (n & 7) / 8 * 6.283; F.mkUnit(i, cx + Math.cos(q) * r, cz + Math.sin(q) * r, n % 10 < 7 ? 'foot' : 'arch'); } }
  try { F.order('charge', { x: f.x, z: f.z }); } catch (e) {} G.player.x = f.x; G.player.z = f.z; G.player.max = G.player.hp = 9e4; });
await p.evaluate(() => window.__frame(20));
const L = await p.evaluate(() => window.__L); console.log(`shaders: ${L.filter(t => t < 0).length} before play, ${L.filter(t => t >= 0).length} after (${L.filter(t => t >= 0).join(' ')})`);
const cdp = await ctx.newCDPSession(p); await p.evaluate(() => { window.__noRender = true; window.__frame(10); });
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
if (A.includes('prof')) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 300 }); await cdp.send('Profiler.start'); }
const run = dt => p.evaluate(dt => { const c = []; for (let i = 0; i < 90; i++) { const t = performance.now(); window.__frame(1, dt); c.push(performance.now() - t); } c.sort((a, b) => a - b); return { med: +c[45].toFixed(1), mean: +(c.reduce((a, b) => a + b) / 90).toFixed(1), p95: +c[85].toFixed(1), men: window.__fb.G.units.filter(u => !u.dead).length }; }, dt);
const r30 = await run(1000 / 30), r60 = await run(1000 / 60); console.log('at 30 fps steps', JSON.stringify(r30), ' at 60', JSON.stringify(r60));
if (A.includes('prof')) { const { profile } = await cdp.send('Profiler.stop'), id = {}, par = {}, inc = {}, self = {}; profile.nodes.forEach(n => { id[n.id] = n; (n.children || []).forEach(c => par[c] = n.id); }); let tot = 0;
  const nm = n => n.callFrame.functionName + ' ' + n.callFrame.url.split('/').pop().split('?')[0] + ':' + n.callFrame.lineNumber;
  profile.samples.forEach((s, i) => { const d = profile.timeDeltas[i]; tot += d; const seen = new Set(); let k = s; self[nm(id[s])] = (self[nm(id[s])] || 0) + d; while (k) { const m = nm(id[k]); if (!seen.has(m)) { seen.add(m); inc[m] = (inc[m] || 0) + d; } k = par[k]; } });
  for (const [t, o] of [['INCLUSIVE', inc], ['SELF', self]]) console.log(t + '\n' + Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, t === "SELF" ? 45 : 75).map(([k, v]) => `${(v / tot * 100).toFixed(1)} ${k}`).join('\n')); }
await b.close();
if (errs.length) console.log('ERRORS', errs.slice(0, 3));
if (process.env.CHECK) { const bad = [errs.length && 'page errors', L.filter(t => t > .5).length > 2 && 'shaders mid-battle'].filter(Boolean); console.log(bad.length ? 'FAILED ' + bad : 'ALL PASS'); process.exit(bad.length ? 1 : 0); }
