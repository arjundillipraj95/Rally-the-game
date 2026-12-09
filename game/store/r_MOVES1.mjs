// MOVES1 the Moves tab on the champion card: every built champion has words for all six rows; Titus shows six rows
// with Ram 60 dmg / 6 s / Lv 3 and Eagle's fall 150 dmg / 60 s / Lv 7; a tap opens a row; the army ult has left the
// Army tab; nothing cut at 851x393. Screenshots in /tmp/menu/. Run from game/.
import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
import { open, frames } from './stage.mjs';
mkdirSync('/tmp/menu', { recursive: true });
let fails = 0; const ok = (v, m) => { console.log((v ? 'ok   ' : 'FAIL ') + m); if (!v) fails++; };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const page = await open(browser, 851, 393, { home: true });
for (let i = 0; i < 8; i++) { await frames(page, 5); await page.waitForTimeout(200); }
const words = await page.evaluate(async () => { const C = await import('/src/champions/index.js'), T = (await import('/src/champions/movetext.js')).MOVETEXT, out = [];
  for (const p of Object.values(C.CHAMPS).filter(p => p.sp1)) for (const k of ['basic', 'ride', 'sp1', 'sp2', 'ult', 'armyUlt']) if (!(T[p.id] && T[p.id][k] && T[p.id][k].what)) out.push(`${p.id}.${k}`);
  return { n: Object.values(C.CHAMPS).filter(p => p.sp1).length, out }; });
ok(words.n >= 4 && !words.out.length, `every champion has words for all six moves (${words.n}${words.out.length ? '; missing ' + words.out.join(', ') : ''})`);
await page.click('#champsBtn'); await page.waitForTimeout(700);
await page.click('.ptile[data-id="titus"]'); await page.waitForTimeout(300);
await page.click('[data-info="moves"]'); await page.waitForTimeout(200);
const t = await page.evaluate(() => [...document.querySelectorAll('.mvrow')].map(r => ({ t: r.textContent.replace(/\s+/g, ' '), ic: !!r.querySelector('.mvI path, .mvI rect, .mvI circle') })));
ok(t.length === 6, `Titus: ${t.length} rows`);
ok(t.every(r => r.ic), 'every row has an icon');
const ram = t.find(r => /Ram of Cassius/.test(r.t)) || { t: '' }, eagle = t.find(r => /Eagle's fall/.test(r.t)) || { t: '' };
ok(/Lv 3/.test(ram.t) && /60 dmg/.test(ram.t) && /6 s/.test(ram.t), `Ram: ${ram.t.slice(0, 160)}`);
ok(/Lv 7/.test(eagle.t) && /150 dmg/.test(eagle.t) && /60 s/.test(eagle.t), `Eagle's fall: Lv 7, 150 dmg, 60 s`);
ok(t.some(r => /Testudo march/.test(r.t)), 'army ult on Moves');
const clip = await page.evaluate(() => { const b = document.querySelector('.csbody'), i = document.querySelector('.csinfo').getBoundingClientRect(); return { over: i.right > innerWidth + 1 || i.bottom > innerHeight + 1, scroll: b.scrollHeight > b.clientHeight, fs: parseFloat(getComputedStyle(document.querySelector('.mvwhat')).fontSize) }; });
ok(!clip.over && clip.fs >= 11, `card inside the screen, words ${clip.fs} px${clip.scroll ? ' (scrolls)' : ''}`);
await page.screenshot({ path: '/tmp/menu/r_MOVES1_titus.png' });
await page.click('.mvrow[data-move="titus.sp2"]'); await page.waitForTimeout(150);
const opened = await page.evaluate(() => { const r = document.querySelector('.mvrow[data-move="titus.sp2"]'); r.scrollIntoView({ block: 'nearest' }); return r.getAttribute('aria-expanded') === 'true' && /Mounted/.test(r.textContent) && /Riposte/.test(r.textContent); });
ok(opened, 'a tap opens Shield of Cassius: mounted and Riposte');
await page.screenshot({ path: '/tmp/menu/r_MOVES1_open.png' });
await page.click('[data-info="army"]');
ok(!/Testudo march/.test(await page.evaluate(() => document.querySelector('.csbody').textContent)), 'army ult no longer on the Army tab');
for (const id of ['devi', 'sigrun', 'hrolf', 'otho']) {
  await page.click(`.ptile[data-id="${id}"]`); await page.waitForTimeout(400); await page.click('[data-info="moves"]'); await page.waitForTimeout(150);
  const n = await page.evaluate(() => document.querySelectorAll('.mvrow').length); ok(n === 6, `${id}: ${n} rows`);
  await page.screenshot({ path: `/tmp/menu/r_MOVES1_${id}.png` });
}
await browser.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
