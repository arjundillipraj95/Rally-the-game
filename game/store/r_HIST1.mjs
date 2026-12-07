// HIST1 (Arjun 28 Nov) battle history: a battle's record (sides, captains, moments, the points curve) kept on the phone
// and sent to the account; only battles from Play; one per match, newest first, at most 100; the History button lists
// them and a tap opens the summary. Shots to /tmp/hist/. Run from game/.
import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
import { open, frames } from './stage.mjs';
mkdirSync('/tmp/hist', { recursive: true });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=sigrun', quality: 'low' }), errs = [];
page.on('pageerror', e => errs.push(e.message));
await page.evaluate(() => localStorage.removeItem('rally-history'));
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
for (let k = 0; k < 60 && (await page.evaluate(() => window.__fb.G.T)) < 120; k++) await page.evaluate(async () => { window.__fb.step(60); (await import('/src/ui/timeline.js')).tlTick(); });
const r = await page.evaluate(async () => {
  const { G } = window.__fb, H = await import('/src/app/history.js'), R = await import('/src/ui/report.js'), O = await import('/src/net/online.js');
  const sent = []; O.online.hist = rec => sent.push(rec);
  const o = {}; const rep = R.buildReport(-1, null);
  o.notPlay = H.recordOf(rep, -1, null) === null; // (not from Play)
  const rec = H.recordOf(rep, -1, null, true); H.keep(rec); H.keep(rec);
  o.rec = { sides: rec.sides.length, rows: rec.rows.length, curve: rec.curve.length, ev: rec.ev.length, me: rec.rows.filter(x => x.me).length, ch: rec.ch, size: JSON.stringify(rec).length };
  o.kept = H.loadLocal().length; o.raw = (localStorage.getItem('rally-history') || '').slice(0, 40); try { localStorage.setItem('zz', '1'); o.ls = localStorage.getItem('zz'); } catch (e) { o.ls = e.message; } o.sent = sent.length;
  const many = Array.from({ length: 120 }, (_, n) => ({ ...rec, k: 'x' + n, t: n })); o.cap = H.merge(many, []).length; o.order = H.merge(many, [])[0].t === 119;
  return o;
});
console.log(JSON.stringify(r));
ok(r.notPlay, 'a battle not started from Play is not kept');
ok(r.rec.sides >= 2 && r.rec.rows >= 4 && r.rec.me === 1 && r.rec.ch === 'sigrun', `the record: ${r.rec.sides} sides, ${r.rec.rows} captains, your champion ${r.rec.ch}`);
ok(r.rec.curve >= 2 && r.rec.size < 16000, `points curve ${r.rec.curve} points; ${r.rec.size} bytes (under the account's 16 kB)`);
ok(r.kept === 1 && r.sent === 2, `kept once on the phone (${r.kept}), sent to the account`);
ok(r.cap === 100 && r.order, 'at most 100, newest first');
// the screens
await page.evaluate(async () => { const { G } = window.__fb, H = await import('/src/app/history.js'), M = await import('/src/app/home.js');
  const l = H.loadLocal(), e = l[0]; H.keep({ ...e, k: 'old1', t: Date.now() - 864e5, result: 'win', place: 1, pts: 31, r: 8.4, mvp: true });
  H.keep({ ...e, k: 'old2', t: Date.now() - 3 * 864e5, result: 'lose', place: 3, pts: 9, r: 4.1, mvp: false });
  window.__testSheet = false; G.state = 'menu'; M.setHomeView('home'); document.getElementById('ovTitle').hidden = false; });
await frames(page, 5); await page.screenshot({ path: '/tmp/hist/0-home.png' });
await page.click('#histBtn'); await frames(page, 3);
const n = await page.evaluate(() => document.querySelectorAll('#histList .hbrow').length); ok(n === 3, `History lists ${n} battles`);
await page.screenshot({ path: '/tmp/hist/1-list.png' });
await page.click('#histList .hbrow'); await frames(page, 3);
const d = await page.evaluate(() => ({ sides: document.querySelectorAll('.hside').length, caps: document.querySelectorAll('.hcaps tbody tr').length, chart: !!document.querySelector('.hchart'), back: !document.getElementById('histBack').hidden }));
ok(d.sides >= 2 && d.caps >= 4 && d.chart && d.back, `a tap opens the summary (${d.sides} sides, ${d.caps} captains, chart ${d.chart})`);
await page.screenshot({ path: '/tmp/hist/2-summary.png' });
await page.evaluate(() => { document.getElementById('histList').scrollTop = 400; }); await frames(page, 2); await page.screenshot({ path: '/tmp/hist/3-summary-low.png' });
await page.click('#histBack'); ok(await page.evaluate(() => document.querySelectorAll('#histList .hbrow').length) === 3, 'Back returns to the list');
ok(!errs.length, `no errors${errs.length ? ' (' + errs[0] + ')' : ''}`);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
