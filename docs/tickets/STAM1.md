# STAM1 Stamina only in duels; mounts heal

Status: shipped 28 Nov 2026

Arjun, 28 Nov: get rid of stamina (kept in duels, where Block and Evade live); computers can't dodge outside a duel;
a mount's health heals in a castle or while not riding, at the champion's rate.

Done when (store/r_STAM1.mjs, look: store/shot_STAM1.mjs):
- Outside a duel nothing costs stamina, nobody is winded, no stamina bar (his or over others).
- In a duel stamina works as before; the bar shows; a duel starts at full.
- Computers dodge only in a duel (captain.js aiEvade).
- Mount: home yard +18/s (core/sim/crown2.js), held castle +20 every 1 s (holding.js), off the horse +6/s (step.js);
  never past full (army.js healHorse). Riding outside a castle: no healing.
