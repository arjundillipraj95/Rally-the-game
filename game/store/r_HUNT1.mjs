// HUNT1 + AIM1 + RIPOSTE1 (Arjun 27 Nov), the host's rules. Sigrun: Pounce goes to a champion over nearer soldiers
// (tap and drag), marks him Hunted 4 s (+0.5 s a basic hit, at most 6), she runs 20% faster toward him, her basic hits
// slow him (20%, the third 30%), +20% damage on him, her hits lock on him, the Hunt at 30%. Aim: the marks list and
// the cancel on a drag onto nobody. Titus: the Shield stores what it blocks and slams it back when dropped. Run from game/.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
async function start(champ) {
  const page = await open(browser, 851, 393, { q: `?crown2=1&champ=${champ}`, quality: 'low' }), errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
  for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
  return { page, errs };
}
// ---- Sigrun ----
let { page, errs } = await start('sigrun');
const r = await page.evaluate(async () => {
  const F = window.__fb, { G } = F, sim = await import('/src/core/sim.js'), S = await import('/src/core/sim/sigrun.js'), H = await import('/src/core/sim/hunted.js');
  const C = await import('/src/champions/index.js'), st = await import('/src/core/state.js'), stats = await import('/src/champions/stats.js'), A = await import('/src/core/sim/army.js'), cap = await import('/src/core/sim/captain.js'), M = await import('/src/ui/aimmarks.js');
  const me = G.player, d = C.champOf(me.ti), o = {}, e = [1, 2, 3].map(k => (me.ti + k) % 4).find(t => st.isEnemyTi(me.ti, t));
  me.mounted = false; G.teams[me.ti].lvl = 7; stats.applyChamp(me); me.hp = me.max = 1e5; for (const s of G.teams) if (s) s.thinkT = 1e9;
  const clear = () => G.units.forEach(u => { if (u !== me && !u.dead && Math.hypot(u.x - me.x, u.z - me.z) < 40) { u.x += 400; u.z += 400; } });
  const foe = sim.mkUnit(e, 0, 0, 'captain'); foe.max = foe.hp = 5000;
  const put = (u, m, side = 0) => { u.x = me.x + Math.sin(me.face) * m + Math.cos(me.face) * side; u.z = me.z + Math.cos(me.face) * m - Math.sin(me.face) * side; u.vx = u.vz = 0; u.dead = false; };
  // 1. champions first: a soldier nearer, the champion further; tap and a drag 3 m off him
  clear(); const man = sim.mkUnit(e, 0, 0, 'foot'); man.max = man.hp = 5000; put(man, 1.5); put(foe, 4.5, .5);
  o.tap = S.pounceTarget(me, null, d.sp1, true) === foe;
  const sp = { x: foe.x + 3 * Math.cos(me.face), z: foe.z - 3 * Math.sin(me.face) };
  o.drag = S.pounceTarget(me, sp, d.sp1, false) === foe;
  const mk = M.marksFor(me, 'pounce', d.sp1, null); o.marks = { n: mk.list.length, tg: mk.tg === foe };
  M.drawMarks(me, 'pounce', d.sp1, sp); M.clearMarks();
  const far = { x: me.x - Math.sin(me.face) * 4, z: me.z - Math.cos(me.face) * 4 }; o.empty = !M.marksFor(me, 'pounce', d.sp1, far).tg && M.cancelsEmpty('pounce');
  // 2. Pounce lands: Hunted 4 s
  foe.stun = 0; foe.iframeT = 0; S.startPounce(me, { x: foe.x, z: foe.z, tap: true }, d.sp1); for (let k = 0; k < 30 && me.pounce; k++) F.step(1);
  o.mark = { on: H.huntedBy(me, foe), left: +(foe.hunted.until - G.T).toFixed(2) };
  // 3. her hits lock on him over the nearer soldier
  put(man, 1, 0); put(foe, 1.6, .9); o.lock = cap.softAim(me, 3.4) === foe;
  // 4. a basic hit: +0.5 s, a slow of 20%; the third 30%
  foe.slowUntil = 0; const u0 = foe.hunted.until; H.huntedBlow(me, foe, false); o.blow = { add: +(foe.hunted.until - u0).toFixed(2), slow: +(1 - foe.slowK).toFixed(2) };
  H.huntedBlow(me, foe, true); o.third = +(1 - foe.slowK).toFixed(2);
  for (let k = 0; k < 10; k++) H.huntedBlow(me, foe, false); o.cap = +(foe.hunted.until - foe.hunted.t0).toFixed(2);
  // 5. damage x1.2 on him, speed x1.2 toward him only
  o.dmg = H.huntedDmg(me, foe); o.dmgOther = H.huntedDmg(me, man);
  me.face = Math.atan2(foe.x - me.x, foe.z - me.z); const s1 = A.speedOf(me); me.face += Math.PI; const s2 = A.speedOf(me); o.spd = +(s1 / s2).toFixed(2);
  // 6. the Hunt at 30% on him, 20% on another
  const foe2 = sim.mkUnit(e, 0, 0, 'captain'); foe2.max = 1000; foe2.hp = 250; put(foe2, 3, -1.5); foe.max = 1000; foe.hp = 250; put(foe, 3, 1.5);
  o.huntOn = S.huntable(me, foe, d.ult); o.huntOther = S.huntable(me, foe2, d.ult);
  // 7. it ends after its time
  for (let k = 0; k < 7 * 30; k++) F.step(1); o.ends = !H.huntedBy(me, foe);
  return o;
});
console.log(JSON.stringify(r));
ok(r.tap && r.drag, 'Pounce: a tap and a drag 3 m off go to the champion over a nearer soldier');
ok(r.marks.n >= 2 && r.marks.tg, `aim marks: ${r.marks.n} in reach, the champion locked`);
ok(r.empty, 'a drag onto nobody: Pounce cancels');
ok(r.mark.on && Math.abs(r.mark.left - 4) < .2, `Pounce marks him Hunted for 4 s (${r.mark.left})`);
ok(r.lock, 'her hits lock on him over a nearer soldier');
ok(r.blow.add === .5 && r.blow.slow === .2 && r.third === .3, `a basic hit: +${r.blow.add} s, slow ${r.blow.slow}; the third ${r.third}`);
ok(Math.abs(r.cap - 6) < .01, `the mark at most 6 s (${r.cap})`);
ok(r.dmg === 1.2 && r.dmgOther === 1, `+20% damage on him only (${r.dmg}, ${r.dmgOther})`);
ok(r.spd === 1.2, `20% faster running at him (${r.spd})`);
ok(r.huntOn && !r.huntOther, 'the Hunt takes him at 25% (Hunted), not another at 25%');
ok(r.ends, 'the mark ends');
ok(!errs.length, `no errors${errs.length ? ' (' + errs[0] + ')' : ''}`);
await page.close();
// ---- Titus ----
({ page, errs } = await start('titus'));
const t = await page.evaluate(async () => {
  const F = window.__fb, { G } = F, sim = await import('/src/core/sim.js'), SC = await import('/src/core/sim/scutum.js'), mel = await import('/src/core/sim/melee.js');
  const C = await import('/src/champions/index.js'), st = await import('/src/core/state.js'), stats = await import('/src/champions/stats.js');
  const me = G.player, d = C.champOf(me.ti).sp2, o = {}, e = [1, 2, 3].map(k => (me.ti + k) % 4).find(t => st.isEnemyTi(me.ti, t));
  me.mounted = false; G.teams[me.ti].lvl = 5; stats.applyChamp(me); me.hp = me.max = 1e5; for (const s of G.teams) if (s) s.thinkT = 1e9;
  G.units.forEach(u => { if (u !== me && !u.dead && Math.hypot(u.x - me.x, u.z - me.z) < 40) { u.x += 400; u.z += 400; } });
  const foe = sim.mkUnit(e, 0, 0, 'captain'); foe.max = foe.hp = 5000; foe.x = me.x + Math.sin(me.face) * 1.6; foe.z = me.z + Math.cos(me.face) * 1.6; foe.stun = 0; foe.dead = false;
  const blow = stats.champDmg(me.ti);
  // nothing blocked: a shove, no harm
  SC.raiseScutum(me, d); SC.dropScutum(me, 'tap'); o.empty = Math.round(5000 - foe.hp);
  foe.x = me.x + Math.sin(me.face) * 1.6; foe.z = me.z + Math.cos(me.face) * 1.6; foe.vx = foe.vz = 0; foe.stun = 0;
  // two blows of 40 blocked: 1 blow + 40
  SC.raiseScutum(me, d); const hp0 = me.hp; foe.dmg = 40; mel.hit(foe, me, 1, { fixed: 40 }); mel.hit(foe, me, 1, { fixed: 40 });
  o.stored = Math.round(me.scutum.stored); o.fill = me.scutumFill; o.me = hp0 - me.hp;
  const f0 = foe.hp; SC.dropScutum(me, 'tap'); o.slam = Math.round(f0 - foe.hp); o.stun = foe.stun; o.want = Math.round(Math.min(2 * blow, blow + 40));
  // the cap: 2 blows
  foe.x = me.x + Math.sin(me.face) * 1.6; foe.z = me.z + Math.cos(me.face) * 1.6; foe.vx = foe.vz = 0;
  SC.raiseScutum(me, d); for (let k = 0; k < 10; k++) mel.hit(foe, me, 1, { fixed: 100 }); const f1 = foe.hp; SC.dropScutum(me, 'time'); o.cap = Math.round(f1 - foe.hp); o.capWant = Math.round(2 * blow);
  // dropped by another move: no slam
  SC.raiseScutum(me, d); mel.hit(foe, me, 1, { fixed: 100 }); const f2 = foe.hp; SC.dropScutum(me, 'other'); o.other = Math.round(f2 - foe.hp);
  return o;
});
console.log(JSON.stringify(t));
ok(t.empty === 0, 'Riposte with nothing blocked: no harm');
ok(t.me === 0 && t.stored === 80 && t.fill > 0, `the shield stores what it blocks (${t.stored}, fill ${t.fill})`);
ok(Math.abs(t.slam - t.want) <= 1 && t.stun >= .25, `dropped: the slam 1 blow + half stored (${t.slam} = ${t.want}), a stagger ${t.stun}`);
ok(Math.abs(t.cap - t.capWant) <= 1, `capped at 2 blows (${t.cap} = ${t.capWant})`);
ok(t.other === 0, 'dropped by another move: no slam');
ok(!errs.length, `no errors${errs.length ? ' (' + errs[0] + ')' : ''}`);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
