// JOIN1's balance check: full computer matches; who hurt the champions (themselves, their men, the joined men, castles and
// camps), and how many champions fell. OFF=1: nobody joins. N: matches. Run from game/ with the dev server up.
import { chromium } from 'playwright'; import { open, frames } from './stage.mjs';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), N = +(process.env.N || 2), sum = { champ: 0, men: 0, join: 0, other: 0 }; let falls = 0, lost = 0, ends = 0;
for (let n = 0; n < N; n++) { const p = await open(b, 640, 360, { q: '?crown2=1&roles=1' });
  await p.evaluate(async off => { window.__noRender = true; if (off) (await import('/src/config/join.js')).JOIN.max = 0; }, !!process.env.OFF);
  await p.click('#segMode button[data-v="crown"]'); await p.click('#goBtn'); await frames(p, 2); await p.evaluate(() => { window.__lost = 0; });
  for (let k = 0; k < 24 && (await p.evaluate(() => window.__fb.G.state)) !== 'end'; k++) await p.evaluate(() => window.__fb.step(900));
  const r = await p.evaluate(() => { const G = window.__fb.G; return { T: Math.round(G.T), end: G.state, h: G.hurtBy, falls: G.teams.reduce((n, s) => n + (s.falls | 0), 0), lost: G.teams.reduce((n, s) => n + (s.lost | 0), 0), champs: (G.champs || []).join(',').slice(0, 90) }; });
  for (const k in sum) sum[k] += r.h[k]; falls += r.falls; lost += r.lost; ends += r.end === 'end'; const t = r.h.champ + r.h.men + r.h.join; console.log(JSON.stringify({ T: r.T, end: r.end, men: +((r.h.men + r.h.join) / t * 100).toFixed(1), join: +(r.h.join / t * 100).toFixed(1), falls: r.falls, lost: r.lost })); await p.close(); }
const t = sum.champ + sum.men + sum.join; console.log(`${process.env.OFF ? 'OFF' : 'ON '} ${N} matches (${ends} to the end): soldiers' share of champion damage ${((sum.men + sum.join) / t * 100).toFixed(1)}% (joined ${(sum.join / t * 100).toFixed(1)}%), champions fell ${(falls / N).toFixed(1)}, soldiers ${(lost / N).toFixed(0)} a match, damage to champions ${Math.round(t / N)}`); await b.close();
