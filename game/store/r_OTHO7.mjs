// OTHO7 (Arjun 9 Dec) Otho as a computer player: in an all-Otho bot match every move is used (Net, Scorpion, Giant
// Ballista, Mega Autootho), fabri are raised and repair; his lines are on his page by moment; the Autootho stay quiet.
// Run from game/.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const page = await open(browser, 640, 360, { q: '?crown2=1&champ=otho&botchamp=otho' }), errs = [];
page.on('pageerror', e => errs.push(e.message));
await page.evaluate(() => { window.__noRender = true; });
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 2);
for (let k = 0; k < 30 && (await page.evaluate(() => window.__fb.G.state)) !== 'end'; k++) await page.evaluate(() => window.__fb.step(900));
const r = await page.evaluate(async () => {
  const { G } = window.__fb, C = await import('/src/champions/index.js'), P = C.CHAMPS.otho, ev = G.othoN || {};
  return { ev: { net: ev.net | 0, snap: ev.snap | 0, scorp: ev.sc | 0, gb: ev.gb | 0, mega: ev.mega | 0, repair: ev.repair | 0 }, champs: [...new Set(G.champs)].join(), state: G.state,
    lines: Object.entries(P.lines.self).map(([k, v]) => k + v.length), army: Object.keys(P.lines.army).length };
});
console.log(JSON.stringify(r));
ok(r.champs === 'otho' && r.state === 'end', `an all-Otho match runs to the end (${r.champs}, ${r.state})`);
ok(r.ev.net > 0 && r.ev.snap > 0, `nets thrown and sprung (${r.ev.net} / ${r.ev.snap})`);
ok(r.ev.scorp > 0 && r.ev.gb > 0, `scorpions (${r.ev.scorp}) and the Giant Ballista (${r.ev.gb})`);
ok(r.ev.mega > 0, `the Mega Autootho (${r.ev.mega})`);
ok(r.ev.repair > 0, `fabri repairs (${r.ev.repair})`);
ok(r.lines.every(l => +l.replace(/\D/g, '') >= 1) && r.army >= 15, `his lines by moment (${r.lines}); fabri lines: ${r.army} moments`);
ok(!errs.length, `no page errors ${errs.slice(0, 3)}`);
await browser.close(); process.exit(fails ? 1 : 0);
