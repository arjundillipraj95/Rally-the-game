<!-- Mirror of the "Champion build template" tab of https://claude.ai/artifact/SUEvN88JzLE4qJwtmYHdRP (tab rev 1, synced 2026-11-28). Read only: the Claude Doc decides. -->

# Champion build template

Copy this for every new champion. The champion's own chat fills it top to bottom; Arjun approves each part in order (looks, basic hits, special 1, special 2, ult, army ult); nothing is built until he says go. A champion is done when every section below is filled and every check passes.

## 1. Who they are

| Field | Fill in |
|---|---|
| Name and title | |
| Culture and home | Real place at its peak (Roman, Viking, Chola, ...) |
| Class | Vanguard, Striker or Raider; sets strong and weak against |
| Lore | 3–4 sentences, plus one loading-screen line |
| Personality and voice | Dry, subtle humour; about 10 voice lines |
| Looks | Silhouette, armour, helmet; team-colour areas stay the same for every champion; stylised-heroic, body size 1.3 |
| Primary weapon | |
| Mount | Horse unless the lore says otherwise (Sigrun's wolf); how mounted play needs skill |

## 2. Stats

Every stat is a share of the base champion, inside the hard guardrails; every plus paid by a minus. Plain numbers shown to players.

| Stat | Base champion | This champion | Why |
|---|---|---|---|
| Health | | | |
| Damage a hit | | | |
| Attack speed | | | |
| Speed (on foot / mounted) | | | |
| Range | | | |

His soldiers take the same shares off the neutral soldier.

## 3. Kit

One row per move. Every move: one job, explainable in one sentence; it looks and does the same thing.

| Move | Level | What it does (one sentence) | Aim guide | Tap does | Mounted version | Numbers (damage, range, recharge) | Feel (wind-up, impact, what the one hit feels) |
|---|---|---|---|---|---|---|---|
| Basic 1-2-3 | 1 | | Target snap | | | | |
| Special 1 | 3 | | | | | | |
| Special 2 | 5 | | | | | | |
| Champion ult | 7 | | | | | | |
| Army ult | 7 | | Army band | | | | |
| In duels | | Basic, block, parry, finisher only; no specials | | | | | |

Aim guide = arrow, circle, cone, lock-on ring, army band or none (Controls: Aiming specials).

### Hit look (agreed with Arjun 11 Dec; approved with each move)

Every move is filled in from all seven views below. The shared base is the same for every champion: white glint, a quick
mild red flash on the one hit, a blue ring when blocked. On top, each champion has his own shapes from his weapon, in his
weapon's accent colour (never a faction colour: those mark the teams). Numbers go in the champion's own block in `game/src/config/hitfx.js`.

| View | What to fill in |
|---|---|
| 1. Warning (before) | What the one about to be hit sees and hears in time to react: wind-up, aim circle or line, a sound cue |
| 2. Attacker (hit) | Shape, colour, size; hit-stop, camera kick, buzz; sound |
| 3. Receiver (react) | Body reaction (flinch, stagger, shove in m, down), how long; shake, buzz; sound |
| 4. Onlookers | What teammates, nearby enemies and a dead player watching see and hear; the same on every phone (joined phones too); quieter far away |
| 5. Miss / blocked / dodged | The attacker knows it failed: whiff sound, stumble or blue ring |
| 6. After | Status left on the target (🌀 stunned, slowed, Hunted, netted) and how long it reads |
| 7. Crowded fight | Which of his effects stay when four ults land at once (big ones first; small glints drop out) |

Soldiers' blows keep the plain hit (no champion shapes): Arjun 11 Dec.

## 4. Army

| Field | Fill in |
|---|---|
| Soldiers to recruit | Types and looks (same animations as every army) |
| Army ult | What the soldiers do, shown by the army band |
| Army lines | About 50 by event |
| Counters | Fits the counter rule (spear on horse, archer on infantry, horse on archers) |

## 5. Checks before build

- **Controls:** every move follows Aiming specials; every button has its own icon; lock-on moves keep the drag highlight; the camera stays still while aiming.
- **Feel:** wind-up 0.3 s or less; hit-stop, toned-down flash, sound and camera kick on every hit; knockbacks real, nobody sent flying; effects fill space like Unite; the player hit feels it too.
- **Fairness:** never locked over 0.5 s (ults aside), no stun over 1 s, everything dodgeable or blockable; a perfect combo can beat their worst matchup.
- **Readable:** the champion stands out from his soldiers; his moves read at the camera's distance.
- **Hit look:** all seven views filled for every move; his block in `config/hitfx.js` exists (r_HIT3 checks it); phone-size screenshots of each hit sent to Arjun.

## 6. Assets

| Asset | How | Made by |
|---|---|---|
| Concept sheet | Reference prompt for ChatGPT, Hunyuan-ready from the start: no held weapons, shields or back-mounted props (props are modelled in Blender), no long cloaks, a clear A-pose with arms 45° out, gaps at arms and legs, empty open hands, plus a front-view-only version; plain light-grey background, no text | Claude writes, Arjun makes |
| 2D splash art | Prompt for Nano Banana; tells a story | Claude writes, Arjun makes |
| 3D model | From the concept (Hunyuan 3D), finished in Blender | Claude |
| Mount model | Blender; must not look like a toy | Claude |
| Animations | Mixamo packs in ~/Rally/assets/mixamo, plus Blender clips; within the clip limit; free only | Claude |
| Effects and sounds | One per move, plus hit sounds; the Hit look (section 3) filled for every move and his own block in `config/hitfx.js` | Claude |
| Move icons | One per button | Claude |
| Voice lines | About 10 champion lines, about 50 army lines | Claude writes |

## 7. Computer play

- Lane by class (Raider jungle, Striker left, Vanguard right) when no player took it.
- When each special and ult is used, and on whom.
- No block or evade outside duels.

## 8. Build and test

- Ticket cards written from the code, big ones split; one data file under 300 lines; numbers in config.js.
- Edge cases listed by the owner before build; build cost noted (new clips, models, effects).
- Tested on an 851×393 touch screen, on foot and mounted, against every existing champion in a duel and in a team fight.
- Screenshots to Arjun before shipping; ships only on his "ship".
