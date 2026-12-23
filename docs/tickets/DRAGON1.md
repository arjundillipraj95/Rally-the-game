# DRAGON1 the god dragon at 8:00

Model: O · Design with Arjun 23 Dec 2026 (Project doc claude/hound-and-dragon-design.md); his idea: each dragon forms out of its own element
Status: built on launch26 23 Dec, test site only, waiting for his play and his "ship". Part 1: his model, four colours, four arrivals.
Part 2 (his "Build", 23 Dec): the fight, in every battle at 8:00. Full attack animations are BOSSART (motion sheets to him first).

## Part 1: what was built
- The model: `tools/models/dragon/build_dragon.py` from his Hunyuan GLB: 18,000 triangles, 30 bones (each wing four, the skin
  stretched between them), 1.2 MB, one mask: belly and horns / wing skin / what glows. It stays grey; the game gives it a god's
  colours (`DRAGON.looks`), stone, white-hot or a shadow (`render/dragon.js`). The same figure drawn as water for Marina.
- The arrivals (`render/arrive.js`, one file per god in `render/arrive/`) follow the seconds since they began and nothing else.
- `?arrivals`: a page of its own to watch them (`app/arrivals.js`): four gods, Near / Far, Slow, drag to look round. Kept for BOSSART.

## Motion sheet (seconds; the same for all four)
| Track | |
|---|---|
| Intent | A god has come, and you know which one before you see a dragon |
| Movement | 0-1 the sign; 1-2.8 the element gathers, slow then fast; 2.8 it breaks; 3.2 gathers itself, up by 3.9 with the wings thrown past their rest; 3.75-4.9 head back, roar; 4.5 the feet land; 5 settled, tail and wings after |
| Light | the sky, clouds, haze and sun turn the god's colour (`TINT`, scene.js), a flash on the break, a little colour stays |
| Camera | in battle it stays with your champion (part 2: tilts up a second near the arena); a shake on the break and the feet |
| Sound | `ui/dragonsfx.js`: the element rising into the break, then wings, roar, feet |

- **Ash**: an asteroid with fire and a smoke trail breaks the ice, the last of the lake goes up as steam; the rock glows, splits;
  the dragon unfolds white-hot and cools to red, sparks off the wings.
- **Marina**: the lake runs back in and wells up into a turning column; a dragon of water; the water falls from the horns down.
- **Onyx**: 150 rocks lift out of the ground, roll in, stack legs, body, wings, head; the cracks light; it shrugs them off.
- **Skye**: a whirlwind takes the lake, dust and grass; a shadow circles down inside; it draws tight; the wings burst it.

## Done when (part 1)
store/r_DRAGON1.mjs (also with BASE= on a build), crown2sim / crown2online, r_HOUND1. Look: store/shot_DRAGON1.mjs.

## Part 2: the fight
Rules `core/sim/dragon.js`, numbers `config/dragon.js`, online `net/dragonnet.js`, drawing `render/dragonfight.js` (moves), `dragonmarks.js`
(the floor's warnings, one shader), `dragonsig.js` (breath and the four gods' attacks), HUD `ui/bossbar.js`, sounds `ui/dragonsfx.js`.
- 8:00: the dragon of the side leading on points (tied: more castles). Its body is a neutral unit with ti 16 + colour, so it is on that
  side for every "is he an enemy" question (`isEnemyTi`). Nobody goes in until 8:05. It breaks the ice, and the Crown with it.
- 1500 + 500 health for each champion against it (Solo 3000, Trio 6000). Nothing heals, stuns, slows, nets or moves it; no finisher.
- Bite 45 every 2 s; tail 35 and a push, behind it, 0.7 s warning; breath 80 in a 12 m cone, 1.2 s warning, about every 10 s.
- At 70% and 35% its god's own attack, 70 with 1.5 s warning: Ash's rocks (the ground burns 4 s), Marina's wave with three gaps (it carries
  you to the wall), Onyx's five lines (rocks stand 4 s and stop arrows), Skye's wind (pulls 2 s, then bursts).
- A living defender in the arena: Striker its attack +25%, Vanguard it takes 20% less, Raider it attacks 25% faster; ends 2 s after he leaves.
- The last hit takes 8 points (Dragonslayer). Alive at 10:00: nobody does, its side are Dragonkeepers. The nexus is no longer shielded by the Crown.
- Computers: its side guards it, the others go for it; they don't stop for soldiers on the way, step out of its marks, and mostly hit it, not
  each other. Computer-only battles with these numbers (or close): it dies in about half.
- The words on screen say dragon, not Crown. The mode is still called The Crown, and ranks are still crowns (MYTH1).
- Found on the way: a player's basic attack measured to a beast's middle, so it could not reach the dragon at all and hardly the hound
  (`softAim`). Computers sticking on a river bank: FIX16.

## Done when (part 2)
store/r_DRAGON2.mjs, r_DRAGON2-join.mjs (two phones), r_DRAGON2-champs.mjs (every champion can hurt it), crown2sim / crown2online with roles off
and on, r_HOUND1. Look: store/shot_DRAGON2.mjs [dir] [gods] [states].
