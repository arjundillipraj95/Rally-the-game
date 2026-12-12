// Battle rules: C1c a champion's ability slots: special attack 1 and 2, the champion ult, the army ult. Each is on
// his page (champions/), opens at its level (LEVELS.unlock) and recharges on its own clock, kept by his army (it
// runs while he is down). The army ult fires from the rally horn when it is full (army.js rallyCry); the others
// from their buttons, a joined phone's presses and the bots. From the saddle a special drops him to his feet first,
// unless it is a mounted one (def.mounted). Locked in a duel: a duel is the basic attack's.
import { LEVELS, FEEL } from '../../config.js';
import { G } from '../state.js';
import { champOf } from '../../champions/index.js';
import { levelOf } from '../../champions/stats.js';
import * as B from '../../champions/blocks.js';
import { dismount, rallyCry } from './army.js';
import { say } from './util.js';
import { dropScutum } from './scutum.js';
import { ULTFX } from '../../config/ultfx.js';
import { fx } from './util.js';

export const SLOTS = ['sp1', 'sp2', 'ult', 'armyUlt'];
export const slotDef = (ti, slot) => champOf(ti)[slot] || null;
const cds = ti => { const s = G.teams[ti]; return s ? (s.cds || (s.cds = { sp1: 0, sp2: 0, ult: 0, armyUlt: 0 })) : null; };
export const cdLeft = (ti, slot) => { const c = cds(ti); return c ? Math.max(0, c[slot] || 0) : 0; };
export const unlocked = (ti, slot) => levelOf(ti) >= LEVELS.unlock[slot];
// (OTHO2/3) a move with charges (its page's `charges`, each refilling `refill` s, `gap` s between uses): the side keeps
// them (s.chg[slot] = { n, t }); its recharge (cds) shows the gap, or with none left the wait for the next one
export const chargesOf = (ti, slot) => { const s = G.teams[ti], d = slotDef(ti, slot); if (!s || !d || !d.charges) return null; const c = s.chg || (s.chg = {}); return c[slot] || (c[slot] = { n: d.charges, t: 0 }); };
function chargeTick(s, ti, dt) {
  for (const slot of ['sp1', 'sp2']) { const d = slotDef(ti, slot); if (!d || !d.charges) continue; const c = chargesOf(ti, slot);
    if (c.n < d.charges) { c.t -= dt; if (c.t <= 0) { c.n++; c.t = c.n < d.charges ? d.refill : 0; } }
    if (c.n <= 0) s.cds[slot] = Math.max(s.cds[slot] || 0, c.t); }
}
// why a slot can't fire now ('' when it can): none, level, cd, down, busy
export function blocked(ti, slot) {
  const d = slotDef(ti, slot), s = G.teams[ti], u = s && s.leader;
  if (!d) return 'none'; if (!unlocked(ti, slot)) return 'level'; { const v = u || (ti === G.myTi ? G.player : null); if (d.toggle && v && v.scutum && !v.dead) return ''; } if (slot !== 'armyUlt' && cdLeft(ti, slot) > 0) return 'cd'; // (C3c: tap again drops it)
  if (!u || u.dead) return 'down';
  if (d.need && !d.need(u, B)) return 'target'; // (C5e: a move that needs someone to use it on: dark without)
  if (u.uwind || u.eagle || u.pounce || u.spin || u.hunt || u.ram || u.stun > 0 || u.carrying || u.duelId || u.execT > 0 || u.execV || u.flood || (u.mounted && d.needFoot)) return 'busy';
  return '';
}
// fire a slot (host and solo): aim is { x, z } on the ground, or none (his facing / the nearest foe in range)
export function useAbility(ti, slot, aim) {
  if (G.role === 'client' || blocked(ti, slot)) return false;
  const d = slotDef(ti, slot), u = G.teams[ti].leader;
  if (d.toggle && u.scutum) { dropScutum(u, 'tap'); return true; } // (C3c: tapped again)
  if (u.scutum) dropScutum(u, 'other'); // (another ability: the shield comes down first)
  if (u.mounted && !d.mounted) dismount(u, false);
  const at = aim && Number.isFinite(aim.x) ? aim : B.aimOf(u, d);
  u.face = Math.atan2(at.x - u.x, at.z - u.z);
  if (slot === 'ult') startWind(u, d, at); else if (d.run(u, at, B) === false) return false; // (ULTFX1: a champion ult winds up first) (OTHO3: nowhere to put it)
  if (d.charges) { const c = chargesOf(ti, slot); c.n--; if (c.t <= 0) c.t = d.refill; cds(ti)[slot] = c.n > 0 ? d.gap || 0 : c.t; } // (OTHO2/3)
  else if (slot !== 'armyUlt') cds(ti)[slot] = (d.cd || 0) + (d.toggle ? d.up || 0 : 0); // (C3c: a raised shield's recharge counts from when it drops)
  u.atkT = G.T; // (MAP5: seen once he strikes)
  say('ability', ti, SLOTS.indexOf(slot)); // (every phone: its sound and name)
  return true;
}
// the army ult, from a full horn (army.js rallyCry): true when his champion has one and fired it
// (INPUT1, Arjun 12 Dec: a press is never thrown away) fire it, or, if he is only busy for now, keep it FEEL.input.buf s
// and fire it the moment he is free (abilityTick). -> true fired, 'kept' waiting, false refused (cooldown, level...)
export function pressAbility(ti, slot, aim) {
  const why = blocked(ti, slot); if (!why) return useAbility(ti, slot, aim);
  if (why !== 'busy') return false;
  (G.abBuf || (G.abBuf = {}))[ti] = { slot, aim, until: G.T + FEEL.input.buf }; return 'kept';
}
function bufTick() {
  const Bf = G.abBuf; if (!Bf) return;
  for (const ti in Bf) { const q = Bf[ti], why = blocked(+ti, q.slot);
    if (!why) { delete Bf[ti]; useAbility(+ti, q.slot, q.aim); }
    else if (why !== 'busy' || G.T > q.until) { delete Bf[ti]; const u = G.teams[ti] && G.teams[ti].leader; if (u && why === 'busy') fx('fxmsg', { k: 'fxnotnow', u }); } }
}
export function useArmyUlt(ti, at) { return !!slotDef(ti, 'armyUlt') && unlocked(ti, 'armyUlt') && useAbility(ti, 'armyUlt', at); }
export function abilityTick(dt) {
  if (G.role === 'client') return; bufTick();
  G.teams.forEach((s, ti) => { if (!s.active || !s.cds) return; for (const k of SLOTS) if (s.cds[k] > 0) s.cds[k] -= dt; chargeTick(s, ti, dt); windTick(s.leader); });
}
// ---------- (ULTFX1, Arjun 3 Dec) the ult's wind-up ----------
// He is planted for `wind` s (his page's, else ULTFX.wind): nothing stuns or shoves him, he still takes damage. A
// move that needs a target (The Hunt) takes it now, so its mark shows through the wind-up. The recharge runs from the
// press; dying in it, or the target gone when it fires, gives it back. Every phone sees it from 'fxult' / 'fxultoff'.
function startWind(u, d, at) {
  const w = d.wind ?? ULTFX.wind, tg = d.need && B.huntTarget ? B.huntTarget(u, d, at) : at.u || null;
  u.uwind = { d, at: tg && d.need ? { x: tg.x, z: tg.z, u: tg } : at, tg, until: G.T + w };
  u.vx = u.vz = 0; u.swing = 0; u.pending = null; u.blocking = false;
  fx('fxmsg', { k: 'fxult', u, a: tg, q: `${w},${at.x.toFixed(1)},${at.z.toFixed(1)}` });
}
function windTick(u) {
  const W = u && u.uwind; if (!W) return;
  const off = why => { u.uwind = null; cds(u.ti).ult = 0; fx('fxmsg', { k: 'fxultoff', u, q: why }); };
  if (u.dead) { off('down'); return; }
  u.stun = 0; u.vx = u.vz = 0; u.launch = false;
  if (W.tg) u.face = Math.atan2(W.tg.x - u.x, W.tg.z - u.z);
  if (G.T < W.until) return;
  u.uwind = null;
  if (W.d.need && !W.d.need(u, B)) { off('gone'); return; }
  const at = W.tg && W.d.need ? { x: W.tg.x, z: W.tg.z, u: W.tg } : W.at;
  if (W.d.run(u, at, B) === false) off('gone');
}
// a computer champion: each slot that is ready, when its page says this is the moment (def.ai), else when an enemy
// champion is within its range, or three enemies
export function aiAbilities(u, foe, fd) {
  if (!foe || G.role === 'client') return false;
  { const s = G.teams[u.ti], d = slotDef(u.ti, 'armyUlt'); // (C3e: his army ult from a full horn, when its page says so)
    if (d && (s.rally || 0) >= 100 && unlocked(u.ti, 'armyUlt') && Math.random() < .3 && (!d.ai || d.ai(u, foe, fd, B)) && rallyCry(u.ti)) return true; }
  for (const slot of ['ult', 'sp2', 'sp1']) {
    if (blocked(u.ti, slot)) continue;
    const d = slotDef(u.ti, slot), want = d.ai ? d.ai(u, foe, fd, B) : foe.leader ? fd < (d.range || 6) : B.circle(u, u.x, u.z, d.range || 6).length >= 3;
    if (want && Math.random() < .5 && useAbility(u.ti, slot, want.x != null ? want : { x: foe.x, z: foe.z })) return true; // (a page's ai may name its own aim: { x, z })
  }
  return false;
}
