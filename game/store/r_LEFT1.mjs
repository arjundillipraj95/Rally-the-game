// LEFT1: a stone thrower's crew wear their own army's figure (Devi's are her archers, Hrolf's/Sigrun's men swordsmen).
import { chromium } from 'playwright';
import { open } from './stage.mjs';
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const page = await open(browser, 851, 393, { q: '' });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const r = await page.evaluate(async () => { const T = await import('/src/render/throwers.js'), G = window.__fb.G;
  G.champs = ['devi', 'titus', 'sigrun', 'hrolf']; return [0, 1, 2, 3].map(ti => T.crewFigure({ ti })).concat(T.crewFigure({ neutral: true, ti: 12 })); });
ok(r[0] === 'archLod', `Devi's crew: ${r[0]}`); ok(r[1] === 'spearLod', `Titus's: ${r[1]}`); ok(r[2] === 'swordLod' && r[3] === 'swordLod', `Sigrun's, Hrolf's: ${r[2]}, ${r[3]}`); ok(r[4] === 'spearLod', `neutral: ${r[4]}`);
await browser.close(); console.log(fails ? `${fails} FAILED` : 'ALL OK'); process.exit(fails ? 1 : 0);
