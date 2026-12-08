# NET3: fair timing (P0.8; Arjun 8 Dec)

Status: built on launch26, waiting for "ship".
- A joined player sees everyone a moment in the past (half his ping plus the drawing delay). `core/sim/rewind.js`: the
  host keeps every unit's last FAIR.keepS s of positions (recordTick each step) and `reached()` judges a joined
  player's blow at its target where the target was on his screen, up to FAIR.maxMs (200) back. A blow that reaches now
  still lands as before. The host's own player is judged as now. Each phone's lag comes from its measured ping (NET1 pg).
- Used for a champion's or soldier's main blow at its target (`melee.js resolveSwing`); sweeps, cleaves and spear lines
  still judge as now.
Done when: r_NET3 (out of reach on the host by 0.2 m, in reach 160 ms back on the attacker's screen: lands; the host's
own player: doesn't; never past 200 ms). lagtest LAG=250 runs.
