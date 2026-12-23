# FIX14 a change of host keeps the mountain's neutral men

Model: O · Found while building HOUND1, 23 Dec 2026. Status: built on launch26 23 Dec; the bug is live on main until this ships.

When the host's phone left a battle, the phone that took over rebuilt every soldier (`adoptBattle`, core/sim/match.js) but made the
camps' and garrisons' men into men of an army that doesn't exist: the battle stopped with an error on its next step. Since F4.
Now they keep their id, post and spot, a cleared camp fills again 90 s later, and the hound goes on where it was (`houndResume`).

Done when: store/r_FIX14.mjs passes. (r_NET2 fails 2 checks and r_MATCH1 stops when the third player leaves, on this machine,
with and without this change.)
