// Move review clips (3 Dec): per champion, each move as a short phone-size (851x393) clip to /tmp/rev/<champ>-<move>.mp4.
// Run from game/ with vite on 8766: node store/clips_REVIEW.mjs [champ ...]
import { chromium } from 'playwright';
import { mkdirSync, rmSync } from 'fs';
import { execSync } from 'child_process';
import { open, frames } from './stage.mjs';
const OUT = '/tmp/rev'; mkdirSync(OUT, { recursive: true });
const champs = process.argv.slice(2).length ? process.argv.slice(2) : ['titus', 'devi', 'sigrun', 'hrolf'];
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const QUAL = process.env.QUAL || 'high';

async function battle(champ) {
  const page = await open(browser, 851, 393, { q: `?crown2=1&champ=${champ}`, quality: QUAL });
  await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
  for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
  return page;
}
// a fresh stage: me at level 7, full health, on foot, my men behind me, an enemy champion and men 7 m ahead, all still
const stage = (page, o = {}) => page.evaluate(async o => {
  const { G } = window.__fb, st = await import('/src/core/state.js'), army = await import('/src/core/sim/army.js'), sim = await import('/src/core/sim.js'),
    stats = await import('/src/champions/stats.js'), Wd = await import('/src/core/world.js'), C = await import('/src/champions/index.js').catch(() => null);
  const p = G.player, me = p.ti, s = G.teams[me]; const foeTi = [1, 2, 3].map(k => (me + k) % 4).find(t => st.isEnemyTi(me, t)), foe = G.teams[foeTi].leader; window.__foe = foe;
  for (const u of window.__staged || []) { u.dead = true; u.hp = 0; } window.__staged = [];
  if (p.mounted) army.dismount(p, false);
  s.lvl = 7; stats.applyChamp(p); p.hp = p.max; p.stun = 0; for (const k of ['pounce','spin','hunt','ram','eagle','rage','carrying','execV']) p[k] = null; p.execT = 0; p.duelId = null; foe.hunted = null; s.cds = {}; s.rally = 100;
  for (const t of G.teams) if (t) t.thinkT = 1e9;
  
  const fwd = (d, side = 0) => ({ x: p.x + Math.sin(p.face) * d + Math.cos(p.face) * side, z: p.z + Math.cos(p.face) * d - Math.sin(p.face) * side });
  const f = fwd(o.foeD || 7); foe.dead = false; foe.hp = foe.max * (o.foeHp || 1); foe.x = f.x; foe.z = f.z; foe.y = Wd.groundY(f.x, f.z); foe.face = p.face + Math.PI; foe.vx = foe.vz = 0; foe.stun = 0; foe.thinkT = 1e9;
  if (foe.mounted) army.dismount(foe, false);
  const kinds = (o.mine || []);
  kinds.forEach((k, i) => { const q = fwd(-2.5 - Math.floor(i / 4) * 1.6, (i % 4 - 1.5) * 1.6); const u = sim.mkUnit(me, q.x, q.z, k); u.face = p.face; u.thinkT = 1e9; window.__staged.push(u); });
  for (let i = 0; i < (o.foes ?? 6); i++) { const q = fwd((o.foeD || 7) + 1.5 + Math.floor(i / 3) * 1.4, (i % 3 - 1) * 1.6); const u = sim.mkUnit(foeTi, q.x, q.z, 'foot'); u.face = p.face + Math.PI; u.thinkT = 1e9; window.__staged.push(u); }
  if (o.mount) { const h = { id: ++G.horseN, x: p.x, z: p.z, face: p.face, state: 'coming', rider: p, t: 0, spd: 0, ti: p.ti, fall: 1 }; G.horses.push(h); army.mountUp(p, h); }
  return { foe: !!foe, lvl: s.lvl };
}, o);

async function rec(page, name, n, act) {
  const dir = `${OUT}/f_${name}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir);
  let i = 0;
  for (let k = 0; k < n; k++) {
    if (act) await act(k, page);
    await frames(page, 2);
    await page.screenshot({ path: `${dir}/${String(i++).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 80 });
  }
  execSync(`ffmpeg -y -loglevel error -framerate 15 -i ${dir}/%03d.jpg -vf "scale=852:-2" -c:v libx264 -preset veryfast -pix_fmt yuv420p ${OUT}/${name}.mp4`);
  rmSync(dir, { recursive: true, force: true });
  console.log('clip', name);
}
const ev = (page, f, a) => page.evaluate(f, a);
const ability = (slot, at) => async (k, page) => { if (k === 3) await ev(page, async ([slot, at]) => { const A = await import('/src/core/sim/abilities.js'), { G } = window.__fb, p = G.player, f = window.__foe;
  const tg = at === 'foe' ? { x: f.x, z: f.z } : at === 'self' ? { x: p.x, z: p.z } : { x: p.x + Math.sin(p.face) * 8, z: p.z + Math.cos(p.face) * 8 };
  window.__last = A.blocked(p.ti, slot) || A.useAbility(p.ti, slot, tg); }, [slot, at]); };

const KIT = {
  titus: { mine: ['foot', 'foot', 'foot', 'foot', 'arch', 'arch'], sp1: 'foe', sp2: 'self', ult: 'foe' },
  devi: { mine: ['arch', 'arch', 'arch', 'arch', 'thrower'], sp1: 'foe', sp2: 'self', ult: 'foe', foeD: 11 },
  sigrun: { mine: ['sword', 'sword', 'sword', 'sword', 'cav', 'cav'], sp1: 'foe', sp2: 'self', ult: 'foe', ultHp: .15 },
  hrolf: { mine: ['sword', 'sword', 'sword', 'sword', 'ram'], sp1: 'foe', sp2: 'self', ult: 'self' },
};
for (const c of champs) {
  const K = KIT[c], page = await battle(c);
  const base = { mine: K.mine, foeD: K.foeD }; const ONLY = (process.env.ONLY || '').split(',').filter(Boolean), want = t => !ONLY.length || ONLY.includes(t);
  // 1 basic combo: walk in close and swing three times
  if (want('1')) { await stage(page, { ...base, foeD: c === 'devi' ? 10 : 2.6 });
    await rec(page, `${c}-1-combo`, 30, async k => { if (k === 2 || k === 8 || k === 14) await page.keyboard.press('Space'); }); }
  // 2 mounted: ride at the enemy and strike
  if (want('2')) { await stage(page, { ...base, mount: true, foeD: 16 });
    await rec(page, `${c}-2-mounted`, 36, async k => { if (k === 0) await page.keyboard.down('KeyW'); if (k === 8) await page.keyboard.down('Space'); if (k === 20) await page.keyboard.up('Space'); if (k === 30) await page.keyboard.up('KeyW'); });
    await page.keyboard.up('KeyW').catch(() => {}); }
  for (const [slot, tag, len] of [['sp1', '3-special1', 30], ['sp2', '4-special2', 36], ['ult', '5-ult', 66]]) {
    if (!want(tag[0])) continue;
    await stage(page, { ...base, foeHp: slot === 'ult' && K.ultHp ? K.ultHp : 1, foeD: slot === 'ult' && c === 'sigrun' ? 4 : base.foeD });
    await rec(page, `${c}-${tag}`, len, ability(slot, K[slot]));
    console.log(' fired', slot, await ev(page, () => window.__last));
  }
  // 6 army ult from the full horn
  if (want('6')) { await stage(page, { ...base, foeD: 10 });
    await rec(page, `${c}-6-army-ult`, 60, async k => { if (k === 3) await ev(page, () => { const { G } = window.__fb, f = window.__foe; window.__fb.rally({ x: f.x, z: f.z }); }); }); }
  await page.close();
}
await browser.close(); console.log('done');
