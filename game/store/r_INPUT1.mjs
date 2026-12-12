// INPUT1 (Arjun 12 Dec: Ram wouldn't come while Devi shot him): a champion's basic hits (arrows, light blows) no longer
// stun a champion; a special pressed while he is briefly busy is kept 0.4 s and fires when he is free; past that he is
// told (fxnotnow) instead of silence. Run from game/.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const page = await open(browser, 844, 390, { q: '?crown2=1&champ=titus&botchamp=devi' });
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 4);
const r = await page.evaluate(async () => {
  const F = window.__fb, { G } = F, L = await import('/src/core/sim/levels.js'), sim = await import('/src/core/sim.js'), M = await import('/src/core/sim/melee.js');
  G.T = 200; F.step(1); const me = G.myTi, p = G.teams[me].leader, out = {}, msgs = [];
  (await import('/src/core/state.js')).bus.on('fxmsg', d => { if (d.k === 'fxnotnow') msgs.push(d.k); });
  L.gainXp(me, 900, 't'); if (p.mounted) sim.dismount(p, false); p.vx = p.vz = 0; p.stun = 0;
  const e = G.teams.findIndex((t, i) => t.active && i !== me && G.ALLY[i % 4] !== G.ALLY[me % 4]), E = G.teams[e].leader;
  if (E.mounted) sim.dismount(E, false); E.x = p.x + Math.sin(p.face) * 1.5; E.z = p.z + Math.cos(p.face) * 1.5;
  // 1. a light blow and an arrow-style shove: no stun on a champion; a soldier still staggers
  M.hit(E, p, 1, null); out.blowStun = p.stun; p.stun = 0;
  const f = sim.mkUnit(me, p.x + 2, p.z, 'foot'); f.guardUp = false; f.blocking = false; M.hit(E, f, 1, { unblockable: true, unparryable: true }); out.soldierStun = f.stun;
  E.x = p.x + Math.sin(p.face) * 8; E.z = p.z + Math.cos(p.face) * 8; p.hp = p.max;
  // 2. pressed while stunned 0.2 s: kept, Ram goes once he's free
  const s = G.teams[me]; s.cds = {}; p.stun = .2; F.ability(0); out.firedAtOnce = !!p.ram; let k2 = -1;
  for (let k = 0; k < 40 && k2 < 0; k++) { F.step(1); if (p.ram) k2 = k; } out.ramAfter = k2;
  for (let k = 0; k < 120 && p.ram; k++) F.step(1);
  // 3. pressed while stunned 0.8 s: dropped after 0.4 s, and he's told
  s.cds = {}; p.stun = .8; p.ram = null; F.ability(0); for (let k = 0; k < 60; k++) F.step(1); out.lateRam = !!p.ram || (s.cds.sp1 || 0) > 0; out.told = msgs.length;
  return out;
});
console.log(JSON.stringify(r));
const ok = [['light blow: no stun on a champion', r.blowStun === 0], ['soldier still staggers', r.soldierStun > 0], ['not fired while stunned', !r.firedAtOnce],
  ['fires once free (kept)', r.ramAfter >= 0 && r.ramAfter <= 20], ['dropped after 0.4 s', !r.lateRam], ['told why', r.told >= 1]];
for (const [n, v] of ok) console.log((v ? 'PASS ' : 'FAIL ') + n);
await browser.close(); process.exit(ok.every(o => o[1]) ? 0 : 1);
