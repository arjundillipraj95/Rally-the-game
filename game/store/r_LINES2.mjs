// LINES2 (Arjun 28 Nov): a champion's lines by the moment (3 each), every line once before any repeats; the attack
// order uses the charge lines; each army its own hit, contact and taunt lines. From game/.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
for (const champ of ['titus', 'devi', 'hrolf']) {
  const page = await open(browser, 851, 393, { q: `?crown2=1&champ=${champ}&botchamp=sigrun`, quality: 'low' });
  await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 4);
  const r = await page.evaluate(async () => {
    const B = await import('/src/render/banter.js'), { G } = window.__fb, C = await import('/src/champions/index.js'), L = C.champOf(G.myTi).lines, p = G.player;
    const say = k => { B.bubbles.length = 0; B.say(p, k, true); return B.bubbles[0] && B.bubbles[0].text; };
    const out = {};
    for (const k of ['back', 'kill', 'ult', 'army', 'castle', 'low', 'crown']) { const got = [0, 1, 2].map(() => say('me_' + k)); out[k] = { got, three: new Set(got).size === 3 && got.every(t => L.self[k].includes(t)) }; }
    const run = Array.from({ length: 14 }, () => say('march')), firstRound = run.slice(0, L.army.march.length);
    out.march = new Set(firstRound).size === L.army.march.length;
    out.focus = L.army.charge.includes(say('focus'));
    out.contact = L.army.contact.includes(say('contact'));
    const sm = G.units.find(o => !o.leader && !o.dead && o.ti === G.myTi); B.bubbles.length = 0; B.say(sm, 'clout', true); out.clout = L.army.clout.includes(B.bubbles[0] && B.bubbles[0].text);
    const sig = G.units.find(o => o.leader && C.champOf(o.ti).id === 'sigrun'); B.bubbles.length = 0; if (sig) B.say(sig, 'me_back', true); out.sigrun = !sig || C.champOf(sig.ti).lines.self.includes(B.bubbles[0] && B.bubbles[0].text);
    return out;
  });
  for (const k of ['back', 'kill', 'ult', 'army', 'castle', 'low', 'crown']) ok(r[k].three, `${champ} ${k}: three different lines (${r[k].got.join(' | ')})`);
  ok(r.march, `${champ} march: every line once before a repeat`); ok(r.focus, `${champ} attack order uses the charge lines`);
  ok(r.contact && r.clout, `${champ} army's own contact and hit lines`); ok(r.sigrun, 'Sigrun keeps her one list');
  await page.close();
}
await browser.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
