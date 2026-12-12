// HIT3 (Arjun 12 Dec): every champion's blows land with his own look (config/hitfx.js); a joined phone finds who
// struck (net/hitguess.js) so it sees the same; the hit sounds exist (ui/hitsfx.js). Run from game/.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const page = await open(browser, 844, 390, { q: '?crown2=1&champ=titus&botchamp=titus' });
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 4);
const r = await page.evaluate(async () => {
  const F = window.__fb, { G } = F, HF = await import('/src/render/hitfx.js'), HG = await import('/src/net/hitguess.js'), CI = await import('/src/champions/index.js'), A = await import('/src/ui/audio.js');
  await import('/src/ui/hitsfx.js');
  const me = G.myTi, p = G.teams[me].leader, out = {}, real = CI.champOf;
  const look = (id, hit, mounted = false) => { const old = G.champs[me], om = p.mounted; G.champs[me] = id; p.mounted = mounted;
    const L = HF.hitLook({ hit, by: me }); G.champs[me] = old; p.mounted = om; return L ? L.kind + ':' + Object.keys(L.K).filter(k => typeof L.K[k] === 'object').join('+') : null; };
  out.champField = CI.champOf(me).id;
  out.looks = { titus: look('titus', 'slash'), devi: look('devi', 'arrow'), pierce: look('devi', 'pierce'), sigrun: look('sigrun', 'slash'), claw: look('sigrun', 'slash', true), bite: look('sigrun', 'bash', true), hrolf: look('hrolf', 'slash'), otho: look('otho', 'bolt'), clang: look('hrolf', 'clang') };
  // a joined phone's guess: an enemy Titus mid-swing beside a man of ours
  const e = G.teams.findIndex((t, i) => t.active && i !== me && G.ALLY[i % 4] !== G.ALLY[me % 4]), E = G.teams[e].leader;
  E.x = p.x + 1.2; E.z = p.z; E.swing = .3; E.swingKind = 0; E.mounted = false;
  out.guess = HG.guessHit(p, 0); E.swing = 0; out.idle = HG.guessHit(p, 0);
  out.sfx = ['thump', 'blockTing', 'ramWhoosh', 'ramBoom'].every(n => typeof A.sfx[n] === 'function');
  return out;
});
console.log(JSON.stringify(r));
const L = r.looks, ok = [['titus crescent', /crescent/.test(L.titus)], ['devi streak', /streak/.test(L.devi)], ['pierce', /^pierce/.test(L.pierce)],
  ['sigrun steep chop', /crescent/.test(L.sigrun)], ['wolf claws', /^claw:.*claws/.test(L.claw)], ['wolf bite', /^bite/.test(L.bite)], ['hrolf sweep', /crescent/.test(L.hrolf)],
  ['otho splinters', /splinters/.test(L.otho)], ['blocked base ring', /block/.test(L.clang)], ['joined phone guess', r.guess && r.guess.hit === 'slash'], ['no guess when idle', !r.idle], ['sounds', r.sfx]];
for (const [n, v] of ok) console.log((v ? 'PASS ' : 'FAIL ') + n);
await browser.close(); process.exit(ok.every(o => o[1]) ? 0 : 1);
