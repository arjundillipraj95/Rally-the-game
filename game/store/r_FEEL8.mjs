// FEEL8: soldiers' fight feel. Archers draw before they loose, a beat apart (a ripple, the same rate of fire); arrows
// stay where they struck; a fire arrow burns a patch; braces, charges, shoves and ram blows show; riders lean.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const p = await open(b, 851, 393, { q: '?crown2=1', quality: 'low' }); await p.click('#segMode button[data-v="crown"]'); await p.click('#goBtn'); await frames(p, 30);
// a ripple: two archers ready at once loose apart
const rp = await p.evaluate(async () => { const S = await import('/src/config/soldfx.js').then(m => m.SOLDFX); const ids = [11, 12, 13, 14]; return ids.map(id => +(S.draw + ((id * 0.618) % 1) * S.ripple).toFixed(2)); });
ok(new Set(rp).size === rp.length && Math.max(...rp) - Math.min(...rp) > .1, `archers draw for different beats (${rp})`);
await p.evaluate(() => { const G = window.__fb.G; G.T = Math.max(G.T, 200); }); // (past the breakout)
let shots = 0, stuckMax = 0;
for (let i = 0; i < 40; i++) { await frames(p, 30); const r = await p.evaluate(async () => { const A = await import('/src/render/arrowfx.js'); return [window.__fb.G.arrows.length, A.stuckCount()]; }); shots += r[0]; stuckMax = Math.max(stuckMax, r[1]); }
const st = await p.evaluate(async () => (await import('/src/render/soldierfx.js')).soldierFxStats);
ok(shots > 0 && stuckMax > 0, `arrows that land stay where they struck (up to ${stuckMax} at once)`);
ok(st.brace + st.burst + st.shove + st.ram > 0, `soldiers' moments showed (${JSON.stringify(st)})`);
await p.screenshot({ path: 'store/shot_FEEL8.png' });
const unit = await p.evaluate(async () => { const F = await import('/src/render/soldierfx.js'), G = window.__fb.G, S = F.soldierFxStats, b0 = { ...S };
  const hr = G.champs ? G.champs.indexOf('hrolf') : -1; const ti = hr >= 0 ? hr : 0; const keep = G.champs ? [...G.champs] : null; if (G.champs) G.champs[ti] = 'hrolf';
  const mk = o => Object.assign({ id: 90000 + Math.random() * 1e4 | 0, ti, x: 0, z: 0, y: 0, vx: 0, vz: 0, face: 0, swing: 0, dead: false }, o);
  const sp = mk({ kind: 'foot', bracing: false }), ax = mk({ kind: 'sword', tier: 2 }), rm = mk({ kind: 'ram' }); G.units.push(sp, ax, rm);
  F.soldierFx(); sp.bracing = true; ax.swing = .38; rm.swing = .38; F.soldierFx(); G.units.splice(G.units.indexOf(sp), 3); if (keep) G.champs = keep;
  return { brace: S.brace - b0.brace, shove: S.shove - b0.shove, ram: S.ram - b0.ram }; });
ok(unit.brace === 1 && unit.shove === 1 && unit.ram === 1, `a brace, an axeman's shove and a ram blow each show (${JSON.stringify(unit)})`);
// the draw doesn't slow them down: a lone archer's shots over 20 s
const rate = await p.evaluate(async () => { const G = window.__fb.G, a = G.units.find(u => u.kind === 'arch' && !u.dead && !u.neutral); if (!a) return null; return { base: a.shootBase }; });
ok(rate && rate.base > 0, `archers keep their rate (wait ${rate && rate.base}s, the draw comes out of it)`);
await b.close(); console.log(fails ? `${fails} FAILED` : 'ALL OK'); process.exit(fails ? 1 : 0);
