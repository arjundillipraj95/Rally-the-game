# DRAGON1 the god dragon at 8:00

Model: O · Design with Arjun 23 Dec 2026 (Project doc claude/hound-and-dragon-design.md); his idea: each dragon forms out of its own element
Status: part 1 (his model, the four colours, the four arrivals) built on launch26 23 Dec (his "Go both"), test site only, waiting for
his look at `?arrivals`. Part 2 (the fight, class bonuses, points, computers, online, the Crown out of battle) waits for his go.

## Part 1: what was built
- The model: `tools/models/dragon/build_dragon.py` from his Hunyuan GLB: 18,000 triangles, 30 bones (each wing four, the skin
  stretched between them), 1.2 MB, one mask: belly and horns / wing skin / what glows. It stays grey; the game gives it a god's
  colours (`DRAGON.looks`), stone, white-hot or a shadow (`render/dragon.js`). The same figure drawn as water for Marina.
- The arrivals (`render/arrive.js`, one file per god in `render/arrive/`) follow the seconds since they began and nothing else.
- `?arrivals`: a page of its own to watch them (`app/arrivals.js`): four gods, Near / Far, Slow, drag to look round. Goes with part 2.
- In a battle nothing has changed yet: at 8:00 it is still the Crown in the ice.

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
