# JOIN1 Your soldiers join your fight

Model: O · Agreed with Arjun 23 Dec 2026 (step 3 of the army plan; "Ok build dont ship")
Status: built on launch26 23 Dec (test site only; not on main until he says "ship")

## Rules (`config/join.js`)
- Your champion hurts an enemy champion (basic, special or ult): for the next 3 s up to 3 of your men within 8 m of you go for
  him too. Each new hit starts the 3 s again. The three nearest to him; swordsmen, spearmen and Autootho if he is within 10 m of
  them, archers if he is in bow range. They set off at a run (x1.35 for .8 s).
- At most 3 joined men on one champion, all armies together. A soldier's blow on a champion stays at half (CROWD1).
- Orders win: men on Hold, in the shield wall, sent at a target or in an army ult stay there. Not in or into a duel, not into a safe
  home, not after a man you can't see. "He's mine!" keeps them off, as before.
- The same for computer champions.
- Target: soldiers do at most a quarter of all damage to champions. If more, fewer men or a longer way to go, not less damage.

## Motion sheet (seconds from the hit)
| Track | |
|---|---|
| Intent | They saw that, and they want in. |
| Movement | 0 the three turn to him; 0-.8 a sprint, leaning in; .8 their own pace; they strike as they arrive |
| Light | a thin ring in your colour closes on the man they are after (.5 s), on your phone and on his |
| Camera | still |
| Sound | a short shout from the three; dust at their feet |
| Receiver | he sees the ring at his feet and three men coming: time to step away |

The ring and the shout at most every 6 s.

## Found on the way
- **Why soldiers stood and watched:** an old rule (soldier.js, "a duel between captains: leave it to them") sent every soldier
  5.5 m back whenever two champions were within 3.5 m of each other, duel or not. The joined men now go in; the rest still give
  room.
- **The search grid was never used:** it was stamped with the time before the clock moved, so every "who is near me" looked at
  every man in the battle. Built after the clock now (`step.js`): the same answers in half the time with 170 men, less with more.
- Two resets at a match's start sat inside a comment (`G.deaths`, match.js): the admin's causes of death carried over.

## Done when
`store/r_JOIN1.mjs` passes; full matches offline and online run to the end; soldiers' share of champion damage is under 25%.
