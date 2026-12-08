// LOD2: far off, every army's soldiers wear their own figure: Devi's archers (and her stone-thrower crews) the Chola
// archer, not the Roman one; Titus's spearmen, the Vikings' swordsmen as before.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const p = await open(b, 851, 393, { q: '?crown2=1', quality: 'low' }); await p.click('#segMode button[data-v="crown"]'); await p.click('#goBtn'); await frames(p, 30);
await p.waitForFunction(async () => { const H = await import('/src/render/heroload.js'); return !!(H.SRC && H.SRC.cholaLod); }, null, { timeout: 60000 }).catch(() => {});
const r = await p.evaluate(async () => { const F = await import('/src/render/herofar.js'), H = await import('/src/render/heroload.js'), G = window.__fb.G;
  const keep = G.champs ? [...G.champs] : null; G.champs = ['devi', 'titus', 'sigrun', 'hrolf'];
  const out = { devi: F.lodOf('arch', 0)[0], titusArch: F.lodOf('arch', 1)[0], spear: F.lodOf('foot', 1)[0], sword: F.lodOf('sword', 2)[0], same: F.lodOf('arch', 0)[1] === H.SRC.cholaLod };
  if (keep) G.champs = keep; return out; });
ok(r.devi === 'chola' && r.same, `Devi's archers far off: the Chola figure (${r.devi})`);
ok(r.titusArch === 'arch' && r.spear === 'foot' && r.sword === 'sword', `others keep theirs (${r.titusArch}, ${r.spear}, ${r.sword})`);
await b.close(); console.log(fails ? `${fails} FAILED` : 'ALL OK'); process.exit(fails ? 1 : 0);
