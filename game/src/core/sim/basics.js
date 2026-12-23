// HIT4 (Arjun 23 Dec: "follow League and Pokémon rules") which champions' basics have the new feel, and how the last basic
// that landed on a man should show (render/soldiers.js, heroes.js). u.hitBasic is set by the rules (melee.js), and on a
// joined phone from its guess at who struck him (net/netgame.js).
import { BASICS } from '../../config/bodyhit.js';
import { FEEL } from '../../config.js';
import { G } from '../state.js';
import { champOf } from '../../champions/index.js';

export const newBasics = ti => { const c = champOf(ti); return !!c && BASICS.who.includes(c.id); };
export const ownFeel = ti => (newBasics(ti) ? BASICS.own : FEEL.own);
// the basic just landed on u: { third, look: BASICS.light | BASICS.third | null (an older feel) }, or null
export function basicOn(u) { const B = u.hitBasic; if (!B || G.T - B.T > .3 || G.T < B.T) return null; return { third: B.third, look: newBasics(B.ti) ? (B.third ? BASICS.third : BASICS.light) : null }; }
