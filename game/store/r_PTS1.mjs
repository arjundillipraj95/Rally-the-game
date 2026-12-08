// PTS1: nexus banners count in your battle history's points; the Points panel opens on the left under the minimap.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const p = await open(b, 851, 393, { q: '?crown2=1' }); await p.click('#segMode button[data-v="crown"]'); await p.click('#goBtn'); await frames(p, 90);
await p.evaluate(() => { window.__fb.G.T = 400; document.getElementById('points').click(); }); await frames(p, 20);
const r = await p.evaluate(() => { const e = document.getElementById('points').getBoundingClientRect(), m = document.getElementById('minimap'), mm = m ? m.getBoundingClientRect() : { bottom: 0 }; return { l: Math.round(e.left), t: Math.round(e.top), b: Math.round(e.bottom), r: Math.round(e.right), mm: Math.round(mm.bottom), h: innerHeight, cas: (document.querySelector('#capList h4') || {}).textContent }; });
ok(r.l <= 20 && r.t >= r.mm - 2 && r.b <= r.h, `the panel opens on the left under the minimap (${JSON.stringify(r)})`);
ok(/5 middle · 3 outer/.test(r.cas || ''), `castles say what they're worth (${r.cas})`);
await p.screenshot({ path: 'store/shot_PTS1.png' });
const h = await p.evaluate(async () => { const K = window.__fb.G.c2, a = window.__fb.G.ALLY[0]; (K.nexusPts || (K.nexusPts = {}))[a] = 5;
  const H = await import('/src/app/history.js'); const me = window.__fb.G.ALLY[0]; return H.recordOf({ rows: [] }, me, () => '', true).sides.find(s => s.a === me).parts; });
ok(h && h.nexus === 5, `history keeps nexus points (${JSON.stringify(h)})`);
await b.close(); console.log(fails ? `${fails} FAILED` : 'ALL OK'); process.exit(fails ? 1 : 0);
