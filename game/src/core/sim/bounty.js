// GOLD4 (Arjun 23 Dec: "increase the bounty from the leading team") the bounty on the leaders. On the mountain, from
// BOUNTY.from to BOUNTY.until, a side ahead of the next one by BOUNTY.lead points or more is wanted: a champion of theirs
// pays BOUNTY.kill instead of KILLGOLD.champ, a castle of theirs pays every army of the side that takes it BOUNTY.castle.
// Their soldiers pay no more than anyone's. Every phone works out who is wanted from the points it already has; the host
// only says so when it begins (a call at most every BOUNTY.callGap s).
import { BOUNTY } from '../../config.js';
import { G, colorOf, activeArmies } from '../state.js';
import { say, fx } from './util.js';
import { c2Points } from './crown2.js';

let at = -1, was = -1;
// the wanted side (an alliance), or -1. Worked out four times a second at most.
export function wantedSide() {
  if (!G.c2 || G.T < BOUNTY.from || G.T >= BOUNTY.until) return -1;
  const q = Math.floor(G.T * 4); if (q === at) return was; at = q;
  let top = -1, a1 = -1e9, a2 = -1e9; const seen = new Set();
  for (const i of activeArmies()) {
    const a = G.ALLY[colorOf(i)]; if (seen.has(a)) continue; seen.add(a);
    const p = c2Points(a); if (p > a1) { a2 = a1; a1 = p; top = a; } else if (p > a2) a2 = p;
  }
  return was = seen.size > 1 && a1 - a2 >= BOUNTY.lead ? top : -1;
}
export const wanted = ti => ti >= 0 && ti < G.teams.length && wantedSide() >= 0 && G.ALLY[colorOf(ti)] === was;
// the host: the call when a side becomes wanted
export function bountyTick() {
  const s = wantedSide(), K = G.c2; if (!K || s === (K.wantedNow ?? -1)) return;
  K.wantedNow = s; if (s < 0) return;
  K.wantedSaid = K.wantedSaid || {}; if (G.T - (K.wantedSaid[s] ?? -99) < BOUNTY.callGap) return;
  K.wantedSaid[s] = G.T; say('wantedOn', s, BOUNTY.kill); fx('netFlush');
}
