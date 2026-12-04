// UI1 check: Attack stays pinned in the corner (no inline position), the pad buttons don't overlap Attack, and the
// teammate face row sits below the death card. node store/r_UI1.mjs (vite on 8766)
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
for (const [w, h] of [[851, 393], [780, 360]]) {
  const page = await open(browser, w, h, { q: '?crown2=1&champ=titus', quality: 'low' });
  await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 30);
  const r = await page.evaluate(async () => {
    const out = {}, box = id => document.getElementById(id).getBoundingClientRect(), atk = box('atk'), pad = atk && document.querySelector('.pad').getBoundingClientRect();
    out.corner = Math.abs(pad.bottom - atk.bottom) < 3 && Math.abs(pad.right - atk.right) < 3; out.inline = document.getElementById('atk').style.position;
    out.over = ['ab1', 'ab2', 'ab3', 'armyBtn'].map(id => document.getElementById(id)).filter(b => b && !b.hidden && b.offsetParent).map(b => { const q = b.getBoundingClientRect(), d = Math.hypot(q.x + q.width / 2 - atk.x - atk.width / 2, q.y + q.height / 2 - atk.y - atk.height / 2); return d < (q.width + atk.width) / 2 - 2 ? b.id : null; }).filter(Boolean);
    const fx = document.getElementById('deathFx'); fx.hidden = false; document.getElementById('dBy').textContent = 'Shot down by'; document.getElementById('dName').textContent = 'Sir Bumble'; document.getElementById('dHow').textContent = '\u2019s archers'; document.getElementById('dNum').textContent = '7';
    const card = document.querySelector('#deathFx .dCard'), al = document.getElementById('deadAllies'); al.hidden = false; if (!al.children.length) al.innerHTML = '<button><img><span>YOU</span></button><button><img><span>DEVI</span></button><button><img><span>SIGRUN</span></button>';
    out.card = card && card.getBoundingClientRect().bottom; out.allies = al && al.getBoundingClientRect().top; return out;
  });
  ok(r.corner && !r.inline, `${w}x${h}: Attack pinned in the corner (${r.inline || 'no inline position'})`);
  ok(!r.over.length, `${w}x${h}: no pad button overlaps Attack (${r.over.join(',') || 'none'})`);
  ok(r.allies >= r.card, `${w}x${h}: faces below the death card (card bottom ${r.card}, faces top ${r.allies})`);
  await page.close();
}
await browser.close(); console.log(fail ? fail + ' FAILED' : 'ALL PASS'); process.exit(fail ? 1 : 0);
