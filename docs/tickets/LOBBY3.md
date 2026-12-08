# LOBBY3: the lobby in two steps, champion then lane (Arjun 8 Dec; replaces LOBBY2's row)

Status: built on launch26, waiting for "ship" (service m_pick from LOBBY2 deploys with it).

Why: LOBBY2's one row of champions wouldn't hold 50.
Built:
- Step 1 (`ui/champselect.js`): "Pick your champion" with the clock, All/Vanguard/Striker/Raider, Owned, a search box (filters
  in place, the keyboard stays). Left: your side's players and their picks (✓ once locked; computers pick at the start).
  Middle: every built champion as a square picture, yours first; not owned: locked; a teammate's: Taken. Right: the
  one you're on (splash, name, class, health, attack, speed) and Lock in.
- Step 2 (`ui/matchlobby.js`): the armies, a "Your champion" card with Change champion (until Done), lanes, Done, Leave.
- Not locked with LOBBY3.autoLockS (20) s left: your current pick is locked (moved to a free one if a teammate holds it).
  No lane with LOBBY3.autoLaneS (3) s left: one your side hasn't taken.
- Classes prefixed `ls` (the Champions screen owns `cs`).
Done when: r_LOBBY3. Screens: shot_LOBBY3_champ, _lane, _taken.

## LOBBY3b (Arjun 8 Dec): every detail before you lock in
- The right side of the champion step: his splash and name, then the Champions screen's own tabs: Stats, Moves (all
  six, tap to open), Army (recruits, tiers, his soldiers' shares), Lore, Skins (Default; more with the shop). The
  content scrolls; Lock in stays at the bottom. The tab content moved to `app/champinfo.js`, shared with the
  Champions screen (r_MENU5, r_MOVES1 still pass). r_LOBBY3 checks every tab. Screens: shot_LOBBY3_champ, _moves.
