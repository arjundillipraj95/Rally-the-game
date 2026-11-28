// Every champion's special 1, special 2 and ult has a button icon (Arjun 28 Nov: Rage shipped without one). Shot of
// Sigrun's buttons to /tmp/hist/icons.png. Run from game/.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=sigrun', quality: 'low' });
const miss = await page.evaluate(async () => { const B = await import('/src/ui/battlehud.js'), C = await import('/src/champions/index.js');
  const out = []; for (const p of Object.values(C.CHAMPS)) for (const s of ['sp1', 'sp2', 'ult', 'armyUlt']) { const d = p[s]; if (d && !B.ICON[d.short]) out.push(`${p.id}.${s} (${d.short})`); } return { n: Object.keys(C.CHAMPS).length, out }; });
ok(miss.n >= 3 && !miss.out.length, `every move has an icon (${miss.n} champions${miss.out.length ? '; missing: ' + miss.out.join(', ') : ''})`);
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
await page.evaluate(async () => { const { G } = window.__fb, st = await import('/src/champions/stats.js'); G.teams[G.myTi].lvl = 7; st.applyChamp(G.player); }); await frames(page, 10);
await page.screenshot({ path: '/tmp/hist/icons.png', clip: { x: 600, y: 170, width: 251, height: 223 } });
await browser.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
