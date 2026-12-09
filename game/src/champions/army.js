// (C3a) a champion's soldiers. Neutral soldiers are the baseline (config FOOT_TIERS, ARCH_TIERS). An army's soldiers
// take every stat their champion has off the base champion, by the same share (Arjun 17 Nov): Titus has 20% more
// health than the base, so do his men; he swings 14% slower, so do they. Upgrades keep their step over that.
// Spearmen: a champion's footmen carry the spear from the start when his page says `spearmen`.
import { FOOT_TIERS, ARCH_TIERS, THROWER_TIERS, SWORD_TIERS, CAV_TIERS, RAM_TIERS, CHAMP_BASE as B } from '../config.js';
import { ARMIES } from '../core/state.js';
import { champOf } from './index.js';
import { armyGrow } from './stats.js';

const own = ti => (ti >= 0 && ti < ARMIES ? champOf(ti) : null);
// his shares off the base champion (1: the same)
export function shares(ti) {
  const c = own(ti); if (!c) return null;
  const s = c.stats; let r = (v, b) => (v == null ? 1 : v / b);
  const g = k => armyGrow(ti, k); // (BAL1: his army grows with his level, in his trait)
  const cap = c.armyCap, r0 = r; if (cap) r = (v, b) => Math.max(1 - cap, Math.min(1 + cap, r0(v, b))); // (OTHO4: his shares capped)
  return { hp: r(s.hp, B.hp) * g('hp'), dmg: r(s.dmg, B.dmg) * g('dmg'), gap: 1 / r(s.rate, B.rate) / g('rate'), spd: Math.max(c.armySpdMin || 0, r(s.spd, B.spd)) * g('spd'), reach: c.ranged ? 1 : r(s.reach, B.reach), range: c.ranged ? r(s.reach, B.rangedReach) : 1 };
}
export function unitRow(ti, kind, tier = 0) {
  const rows = { foot: FOOT_TIERS, arch: ARCH_TIERS, thrower: THROWER_TIERS, sword: SWORD_TIERS, cav: CAV_TIERS, ram: RAM_TIERS }[kind]; if (!rows) return null; // (C2: and stone throwers) (C2b: swordsmen and cavalry)
  const P = champOf(ti).tiers && champOf(ti).tiers[kind], o = P && P[tier], t0 = (o && o.from0 ? rows[0] : rows[tier]) || rows[0]; // (OTHO4: his tiers grow from the base row) // (C4: a champion's own line: names and changes)
  const t = o ? { ...t0, ...o, hp: o.hp ?? t0.hp * (o.hpX || 1), dmg: t0.dmg * (o.dmgX || 1), arrow: o.arrow ?? (t0.arrow != null ? t0.arrow * (o.dmgX || 1) : t0.arrow) } : t0, k = shares(ti); if (!k) return t;
  if (o && o.fixed) return { ...t, cd: t.cd }; // (OTHO4: Otho's fabri keep their own numbers, not his shares)
  return { ...t, hp: t.hp * k.hp, dmg: t.dmg * k.dmg, arrow: t.arrow != null ? t.arrow * k.dmg : t.arrow, cd: t.cd * k.gap, shoot: t.shoot != null ? t.shoot * k.gap : t.shoot,
    spd: t.spd * k.spd, reach: t.reach * k.reach, range: t.range != null ? t.range * k.range : t.range, horse: t.horse != null ? t.horse * k.hp : t.horse }; // (C2b: his cavalry's horses too)
}
export const spearman = u => !!u && u.kind === 'foot' && !u.neutral && !u.auto && (u.tier >= 1 || !!(own(u.ti) && own(u.ti).spearmen)); // (OTHO4: his Autootho carry no spears)
// (OTHO4) Otho's men: his footmen are Autootho (u.auto: machines, fabri repair them, they merge), his archers fabri
// (u.fabri: repair, x`structX` on machines and gates). Set on the host's units and a joined phone's copies alike.
export function tagMen(u, tier = u.tier | 0) {
  const c = own(u.ti); if (!c || !c.fabri || u.neutral) return u;
  if (u.kind === 'foot') u.auto = true;
  if (u.kind === 'arch') { const t = unitRow(u.ti, 'arch', tier) || {}; u.fabri = true; u.repair = t.repair || 10; u.structX = t.structX || 2; }
  return u;
}
