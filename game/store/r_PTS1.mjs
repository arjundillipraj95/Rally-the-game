// PTS1/PTS2: nexus banners count in your battle history's points; the Points panel stays where it was (centred under
// the top bar), with the middle castles (5) and outer castles (3) apart and the nexus under them in the first column.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const p = await open(b, 851, 393, { q: '?crown2=1' }); await p.click('#segMode button[data-v="crown"]'); await p.click('#goBtn'); await frames(p, 90);
await p.evaluate(() => { window.__fb.G.T = 400; document.getElementById('points').click(); }); await frames(p, 20);
const r = await p.evaluate(() => { const e = document.getElementById('points').getBoundingClientRect(), cols = [...document.querySelectorAll('#capList > div')];
  const h4 = c => [...c.querySelectorAll('h4')].map(h => h.textContent);
  return { l: Math.round(e.left), r: Math.round(innerWidth - e.right), first: h4(cols[0] || document.body), second: h4(cols[1] || document.body),
    mid: (cols[0].querySelectorAll('.pls')[0] || { children: [] }).children.length, outer: (cols[0].querySelectorAll('.pls')[1] || { children: [] }).children.length }; });
ok(Math.abs(r.l - r.r) < 40, `the panel stays centred where it was (left ${r.l}, right ${r.r})`);
ok(/^Middle castles/.test(r.first[0]) && /^Outer castles/.test(r.first[1]) && /^Nexus/.test(r.first[2]) && r.mid === 4 && r.outer === 8, `middle and outer castles apart, the nexus under them (${r.first.join(' | ')}; ${r.mid} + ${r.outer})`);
ok(!r.second.some(t => /^Nexus/.test(t)), `the second column: ${r.second.join(' | ')}`);
await p.screenshot({ path: 'store/shot_PTS1.png' });
const h = await p.evaluate(async () => { const K = window.__fb.G.c2, a = window.__fb.G.ALLY[0]; (K.nexusPts || (K.nexusPts = {}))[a] = 5;
  const H = await import('/src/app/history.js'); const me = window.__fb.G.ALLY[0]; return H.recordOf({ rows: [] }, me, () => '', true).sides.find(s => s.a === me).parts; });
ok(h && h.nexus === 5, `history keeps nexus points (${JSON.stringify(h)})`);
await b.close(); console.log(fails ? `${fails} FAILED` : 'ALL OK'); process.exit(fails ? 1 : 0);
