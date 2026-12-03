// FX1d check: a perfect ride-by flashes; a gate broken throws splinters; a castle taken: CAPTURED!; your champion kill:
// SLAIN! and gold edges. node store/r_FX1d.mjs (vite on 8766)
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=titus', quality: 'low' });
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
const r = await page.evaluate(async () => {
  const { G, bus } = { G: window.__fb.G, bus: (await import('/src/core/state.js')).bus }, MF = await import('/src/render/momentfx.js'), st = await import('/src/core/state.js'), p = G.player;
  const f0 = MF.momentStats.flashes; bus.emit('fxmsg', { k: 'fxride', u: p, a: p, q: 'perfect' }); const ride = MF.momentStats.flashes > f0;
  bus.emit('fxmsg', { k: 'fxgate', u: p }); const gate = MF.momentStats.splinters;
  const hid = G.holds.findIndex(h => h.kind === 'castle'); bus.emit('msg', { k: 'holdTaken', a: [0, 'castle', hid] }); const cap = MF.momentStats.captured;
  const foe = [1, 2, 3].map(k => (p.ti + k) % 4).find(t => st.isEnemyTi(p.ti, t)); bus.emit('msg', { k: 'capDown', a: [foe, G.myTi] }); const slain = MF.momentStats.slain;
  return { ride, gate, cap, slain };
});
ok(r.ride, 'a perfect ride-by flashes your screen');
ok(r.gate > 0, 'a gate broken throws splinters');
ok(r.cap > 0, 'a castle taken: CAPTURED!');
ok(r.slain > 0, 'your champion kill: SLAIN! and gold edges');
await browser.close(); console.log(fail ? `${fail} FAILED` : 'ALL PASS'); process.exit(fail ? 1 : 0);
