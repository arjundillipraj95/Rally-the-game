# Rally: project state

Work on `launch26` (test site https://rally-preview.arjun-rally.workers.dev deploys on every push; `main` = live).
Every builder updates this file as the last step of its ticket. Keep it under ~120 lines; finished detail goes to
`docs/history/2026-11-log.md` (the full board as of 26 Nov is at its end).
Last updated: 2026-12-30 (BOSSART part 1).

## On launch26 only (30 Dec), waiting for Arjun's look: BOSSART part 1
- BOSSART (card): the hound's full movement, glow, sounds, and what its blows do to a champion's body. Looks only. `config/houndmoves.js`,
  `render/houndmotion.js`, `render/beasthit.js`, `render/rig/keys.js`. r_BOSSART, clip_BOSSART. Part 2, the dragon, after his look.

## Shipped to main 23 Dec: ARMY2-3, GOLD4, HIT4, JOIN1, FIX15
- ARMY2 (card): no watchtower to buy (`G.wtowers` is Otho's machines' list now), no hidden Horse upgrade; rammers' Iron Head and
  Roofed Ram (`RAM_TIERS`, rig/ramlook.js). Joined phones now see upgraded soldiers and Otho's men as they are. r_ARMY2.
- GOLD4 (card): income 3/s + 1.5/s a castle; a side 5+ points ahead is WANTED from 2:00 to 8:00: 150 a champion, 100 each for a
  castle (`BOUNTY`, sim/bounty.js); held-castle gold paid once, not every tick. r_GOLD4.
- HIT4 (card, motion sheets): Ram folds and drives back, Eagle's fall to one knee, Thunder Drop bounces (config/bodyhit.js);
  Titus's basics light and on time; no champion's basic locks a champion. r_HIT4, r_HIT4-join, clip_HIT4.
- ARMY3 (card, motion sheets; built after "Ok build dont ship"): Titus's archers' first upgrade: every 6 s they loose as one and
  soldiers under it stop 1 s (sim/drill.js); Otho's Oak Frame: an Autootho gets back up once with 25% (was +25% health; sim/getup.js).
  render/army3fx.js. r_ARMY3, r_ARMY3-join, clip_ARMY3.
- JOIN1 (card): hit an enemy champion and up to 3 of your men within 8 m go for him 3 s (config/join.js, sim/join.js). They no longer
  stand back when two champions fight up close. Soldiers' share of champion damage about 14% in 6 computer matches (limit 25).
  r_JOIN1, bal_JOIN1. Also: the "who is near" grid works now (step.js), same answers in half the time.
- FIX15 (card, a live bug): from about 7:30 joined phones got no hits, specials or calls (the update was cut to 3,900
  characters); a new moment is never cut now (netgame.js trimSnap). r_FIX15.
- Decided 23 Dec: a timed ride-by and a timed pull off a horse keep their stun on a champion.
- Next, design first: the other specials (Pounce, Piercing shot, Tiger's volley, the Net) and basics as HIT4.
- Tests that fail the same on 39ba1d1 (old numbers or set-ups, not regressions): r_FEEL2, r_FEEL4, r_RAM2, r_C3b, r_C3d,
  r_CASTLE1, r_HROLF1 (Last Round), r_FEEL8, r_C1d (4); r_C3k is random.


## Shipped to main 22 Dec: SMOOTH1 + LOOK1
- SMOOTH1 (card): shaders built on the menu, soldiers decide 30 times a second (config/smooth.js, sim/cadence.js), men out of the
  picture not drawn, even camera glide: big fight 58 -> 37 ms a frame on a 4x slowed CPU. r_SMOOTH1.
- LOOK1 (card): Devi's far archers rebuilt (were black and headless), far soldiers walk, cloth and champion edge light, lighter
  ground, fewer specks, label overlaps (config/lookfx.js). r_LOOK1, shot_LOOK1. New far figures: check them with r_LOOK1.
- LOOK2 (trees, castle walls, rocks): pictures to Arjun first; not started.

## Shipped to main 22 Dec: SIG1
- SIG1 (card): Hrolf's one horn, the same size and hold everywhere (`HORN_HOLD`, poses.js), held round its outside, its rim at
  his lips in Last Round and the home swig; Sigrun's own long axe (axe_sigrun_long.glb), her men keep the short one. No
  numbers changed. r_SIG1, shot_SIG1. The horn hangs on his belt when not in his fist.

## Shipped to main 23 Dec: HOUND1-2, DRAGON1, FIX14, FIX16
- HOUND1 (card): the Gatehound replaces the Sceptre at 5:00: Arjun's model, two phases, ghosts, last hit pays 5 points and a level on
  every castle held. `config/hound.js`, `core/sim/hound.js`, `net/houndnet.js`, `render/hound.js`. r_HOUND1, r_HOUND1-join, shot_HOUND1.
  HOUND2 (same card): gentler on champions after Arjun's playtest (bite 35/2 s, pounce 45 at anyone, charge 60).
- FIX14 (card): the host leaving a battle no longer crashes it (live bug since F4: neutral men lost). r_FIX14.
- Old failures, same without these: r_C5b (6), r_AI1 (1), r_F7, r_FIX4, r_NET2 (2), c2bits, r_MATCH1 (stops when a player leaves).
- DRAGON1 (card): at 8:00 the leading side's god dragon comes, one side guards it, three attack; last hit 8 points. The Crown is out of
  battles (the mode's name stays). `core/sim/dragon.js`, `config/dragon.js`, `net/dragonnet.js`, `render/dragonfight.js`, `dragonmarks.js`,
  `dragonsig.js`, `render/arrive/`, `ui/bossbar.js`. `?arrivals` shows the four arrivals. r_DRAGON1, r_DRAGON2 (-join, -champs), shot_DRAGON2.
- FIX16 (card): computers no longer stick on a river bank.
- Next, each on Arjun's go: WARD1 (castle level 4), BOSSART (motion sheets
  first), MYTH1 (words: lore, champion lines, ranks, the mode's name). Design: Project doc claude/hound-and-dragon-design.md.

## Shipped to main 18 Dec: HOME3
- HOME3 (card): home stances Devi (bow planted, sights an arrow), Sigrun (axe on shoulder, lazy turn), Otho (tinkers, winds
  his crossbow, never looks at you); Hrolf's horn held by its mouth, the swig tips it up at his lips (home only; battle chug
  unchanged). Legs pointed straight, feet fitted to the ledge (`onLedge`, home.js); poses aim by `aimKeys`, a hand turned by
  what it holds (12-number aim), `twirl`, horn `propBasis/Shift/Scale`, Otho's `xbow` (posefx.js). Home men his own first
  recruits (Otho's Autootho), none out wide; home draws at min(dpr, 2) (`sharp`, scene.js). r_HOME3, shot_HOME3.
  Motion sheets per the rally-motion skill in the card. r_HOME2 needs a fresh vite (second module copy otherwise).
  17 Dec fix (Arjun: legs, hands): `square` takes the battle idle's hip/chest twist off (was knock-kneed); `shift` slides a
  piece into the fist; legs set to the model's bind pose (Titus too, now square to the camera); `reach` (two-bone) puts Otho's left hand on his crossbow and Hrolf's fist at his mouth. r_HOME3 checks each fist on its piece.

## Shipped to main 16 Dec: GODS1, HOME2, HAND1, HAND2, GATES2/3
- GODS1: the sides are the dragon gods Marina, Ash, Onyx, Skye (config TEAMS, style-guide colours); castles keep their names.
- HOME2 (card): the home at night under the eclipse, on a stone ledge in a spotlight; Titus arms crossed, Hrolf with his horn; home restyled. Next: Devi, Sigrun, Otho stances.
- HAND1 (card): hand bones (fingers as one + thumb, 30-bone skeleton) via tools/models/hands.mjs; shapes in config/hands.js; Titus done.
- HAND2 (card): hand bones on Hrolf, Devi, Sigrun, Otho (all five 30 bones; tool now fits hanging hands by finger/thumb lines); battle hands per champion (config BATTLE_HANDS, duel shapes for Devi/Otho), each held piece seated where the hand closes (render/rig/hands.js gripHands); Hrolf's horn poses wrap. Autootho/fabri and the unused champion _lod files left without hand bones (recommended, not yet confirmed by Arjun). Follow-up (same day): weapons fitted to each hand's own skin (render/rig/gripfit.js: the handle through the hole the closed hand leaves, the hand shut only as far as the handle is thick, a thin handle pressed to the side), turned along the knuckle line; Otho's crossbow hangs from his right fist (heroes.js XBOW_GRIP). Sigrun's small hand presses into her thick haft a little.
- Voice guide: Project doc claude/rally-voice-guide.md (all new text follows it).
- GATES2 (card): every castle has 4 gates, all 6.4 m wide (riders fit); the pathfinder treats a standing gate as a wall
  for every side but its holder's, so soldiers and computers go in through a broken gate; all shut: nearest gate, as before.

## On launch26 (15 Dec), waiting for Arjun's look: OTHO10
- OTHO10 (card): Otho rebuilt from Arjun's original GLB: clean cloak back, thin hem border, no blue boards or brown
  tears in the crossbow stance (arm weights off the cloak). Small fold low on his right side left.

## Shipped live 13 Dec: CROWD1
- CROWD1 (card): a champion's basic hits x1.4 on soldiers (a footman in 3 hits, 2 from behind), a soldier's blows x.5 on a
  champion and his mount (swings, arrows, javelins, stones, cavalry charge), at most 3 melee soldiers swing at one champion
  (the rest wait 2.6 m out). Numbers `UNITS.vsMen/menOnChamp`, `CROWD` (config/champs.js); rules `core/sim/crowd.js`.
  Specials/ults (extra.fixed), machines, castle shooters, soldier-on-soldier unchanged. r_CROWD1, r_INPUT1, r_HIT3,
  crown2sim off/on pass, crown2online same as before. Not checked in a live AI fight: the waiting ring (soldier.js) and
  the 5-footmen kill times; r_CROWD1 tests the cap on the rules (the crown test setup pulls soldiers away).

## Shipped live 12 Dec: INPUT1
- Ram wouldn't come while Devi shot him: every arrow stunned him .12 s and a special pressed during a stun was dropped silently.
  Now a champion's basic hits (arrows, light blows, from anyone) flinch but don't stun a champion (soldiers still stagger;
  real stuns stay); a special pressed while busy still aims and is kept 0.4 s (FEEL.input.buf), host and joined phones
  (`pressAbility`), then "Stunned"/"Busy" (fxnotnow); a joined phone's button shows the cooldown only when the host fired it.
  r_INPUT1 + crown2sim/crown2online roles off/on pass.

## Shipped live 12 Dec: HIT3
- Every champion's hits have his own look (`config/hitfx.js`, one block each; render/hitfx.js): Devi arrow streak, Piercing
  line flash, volley glint+dust; Sigrun steep chop, wolf claws/bite, red while raging; Hrolf wide flat sweep, shove ring+dust;
  Otho bolt splinters (smaller from machines), Focused hammer ring. Soldiers keep the plain hit (Arjun 11 Dec).
- Joined phones see everyone's hits: `net/hitguess.js` finds the champion who struck from the snapshot.
- Hit sounds (`ui/hitsfx.js`): thump under a champion's hit, ting on a block, Ram whoosh + boom.
- r_HIT3, shot_HIT3 (/tmp/hit3), crown2sim + crown2online roles off/on pass. 

## Shipped live 11 Dec evening (Arjun's "ship")
- EAGLE2 (card): Eagle's fall staggers enemy champions 0.5 s and shoves them ~1.5 m (was .22 s); soldiers still down 1 s. r_EAGLE2.
- Template (design 16): "Hit look" section, seven views per move (warning, attacker, receiver, onlookers, miss, after,
  crowded fight); own `FEEL.hitfx` block per champion; soldiers keep the plain hit. Claude Doc not yet updated to match.

## Shipped live 11 Dec (with Otho): HIT2 (11 Dec: HIT1 sparks dropped as "too weird"; HIT2 after Arjun's MazeBreaker clip)
- Titus's blows land as bold shapes (`render/hitfx.js`, `FEEL.hitfx`): sword = star glint + orange crescent, bash = glint +
  ground ring, blocked = blue ring (no words: Arjun 11 Dec), Ram = flame burst + glint + big ring. Hit flash is a strong red (`FEEL.light`),
  on everyone. Own heavy blow nudges the camera. Joined phones see them on their own hits only. Check: `store/shot_HIT2.mjs`.
- Waiting on Arjun: other champions, and the hit audio plan (thump under hits, ting on blocks, Ram whoosh+boom).

## Shipped live 11 Dec (9 Dec: Otho, Arjun's "build OTHO1-5 and 7, then the machine art")
- Otho, The Architect (Roman Striker, `champions/otho.js`, design `docs/spec/design/17-otho.md`). Rules: bolts 20/20/30,
  Wind-up Cart (no self-heal; he repairs it standing still), Focused mode in duels (`core/sim/otho.js`); Net (`othoNet.js`);
  Scorpion and Giant Ballista as owned machines in G.wtowers (`machines.js`); Autootho = footmen with u.auto, fabri =
  archers with u.fabri, repair and drag-to-repair (`fabri.js`); Mega Autootho (`mega.js`); charges on buttons (abilities.js).
  Bots use every move (r_OTHO7). Looks: `render/othofx.js`, machines/cart from `tools/models/otho/make_machines.py`.
  Models (10 Dec): Arjun's Otho, Autootho, fabri rigged (tools/models/otho), splash/portraits from his art.
  r_OTHO1-5, r_OTHO7, r_MOVES1, r_ICONS, crown2sim off/on, crown2online pass. Waiting: Arjun's playtest, then "ship".
- OTHO8 (10 Dec, Arjun's playtest): splash crops framed on Hrolf and Otho (page `art`), Otho's new tile; Otho upright
  with a crossbow hold (config/poses.js `crossbow`, the hand ballista aimed where he faces), no loose arrow; 24/24/36 bolts,
  the heavy one slows 30% 1 s, 360 health; Autootho 25 gold (page `costs`). r_HROLF1's Last Round checks were already
  failing before this (old test). Waiting: Arjun's look at the stance, then "ship".
- OTHO9 (11 Dec, agreed with Arjun): scorpion every 0.8 s; Giant Ballista 8 s, a bolt a second, 50 champions / 20
  soldiers, champions first, piercing, dodgeable; net x2 during the hold then 30% slow 1.5 s. Fixed: the Bronze
  Plating Autootho freeze, the hand ballista never drawn (folded), the stretched hand-to-hip faces on Otho's model.
- FXEFK (Effekseer): closed 15 Dec, not built (toon look rejected 11 Dec; grounded code hit looks HIT2/HIT3 instead).
## Shipped live (8 Dec: Arjun's "build 1 to 6"; on main, confirmed 13 Dec). Still to test: two phones for voice (V1e) and rejoin
- V1e (card): party voice watched for life; dropped calls redial; wakes after app switch; friend dots. r_V1e. Needs a 2-phone test.
- REJOIN1 (card): Rejoin battle on the menu while a dropped online battle runs; host gives the seat back. r_REJOIN1.
- LOBBY2 (card): champion pick in the lobby (class filter, picture grid, one per army, main kept). Service m_pick. r_LOBBY2.
- FEEL8 (card): soldiers' fight feel, every army (arrows reel and stick, rippled draws, brace/charge dust, riders lean).
- LEFT1 (card): thrower crews wear their army's figure; home buttons unsquashed (history .hrow clash, live since 28 Nov). r_LEFT1, r_SIZE1 current.
- NET1 (card): region-first matchmaking, best-RTT host, hand-over to the lowest-ping phone. r_NET1. Service parts deploy on ship.
- Batch 2 (Arjun's go 8 Dec): PTS1 nexus points in history/report, Points panel on the left; LOBBY3 two-step lobby
  (champion select with filters/search/splash/Lock in, then lane; auto-lock at 20 s); FEEL8 soldiers' feel (rippled
  draws, stuck arrows, fire patches, brace/charge/shove/ram moments, riders lean); NET2 host steps down on a collapsed
  link; NET3 fair timing (blows judged where the target was on the attacker's screen, <=200 ms); LOD2 Devi's far
  archers Chola. Cards for each; r_ tests pass; crown2sim (roles off/on) and crown2online pass.
- Waiting on Arjun: two-phone tests of voice (V1e) and rejoin; Metered sign-up for the voice relay (V1b).

## Live on main (26 Nov)
- The relaunch: new mountain (MAP), castles (CASTLE1-10, ORD1), champions Titus (C3), Devi (C4), Sigrun (C5), Stage 1
  finish (GOLD1-3, SCEP1, RATE1, MATCH1, HEAL1, BAR1), bots pick champions (BOT1), factions (FAC1), menus (MENU1-5).
- 26 Nov: FEEL1 Titus's sword, sword, bash; the champion hit feels it; hit flash toned down. FEEL2 Titus's specials and
  every mount (Ram .3 s warning, through soldiers; Shield stab, blows bounce; Eagle locks on, springs off the horse;
  Testudo shove, stab, heavy shove; mount pushes capped; ride-by ring at waist; Devi draws on horseback). CAM2 turning
  camera back as default (Settings > Camera). FIX13 picture after rotate, Fortify tappable. AUD1 sound bars.
- Arjun hasn't played the FEEL build on his Android yet.

## Shipped 28 Nov afternoon (main = launch26)
- AIM2 (card): Aiming specials: ✕ above the buttons cancels; camera still while aiming; Ram tap goes at an enemy
  champion in reach; army band for Testudo/Svinfylking, reach ring for circle moves (Arrow storm); army ult is a round
  button above the ult (its own icon; no longer Order's hold). r_AIM2. Waiting on Arjun: Tiger's volley circle or
  line; mounted hold-for-power numbers.
- LINES2 (card): Titus's and Devi's lines rewritten (3 per champion moment, own army lines for orders, hits, contact,
  taunts); attack uses the charge lines; no line repeats before its list is used up. r_LINES2.

- HROLF1 shipped 28 Nov (card): Hrolf, Viking Vanguard, the fourth champion: sweep-sweep-shove, Thunder Drop (2x, stays on
  Gristle the boar), A Round for the Table (25% team heal), Last Round (+20% all, amber), Skjaldborg; axemen with Shield-bash
  and the new rammers (kind `ram`, 2 places, 3x on structures). Foot floor 5.3. Art via tools/models/hrolf/. r_HROLF1,
  shot_HROLF1, r_ICONS, crown2sim/online off+on, crown2sim all-Hrolf. Polish left on the card ("Not yet").

## Shipped live (on main, confirmed 13 Dec)
- HOLD1 (card, 3 Dec): Devi's hold-lock (gold ring), Sigrun's wolf lunge (hold, gold ~4.5 m, bites in passing, runs
  on), axes edge out (Sigrun, Hrolf, their men), Moves rows say what Hold does. `core/sim/wolflunge.js`. r_HOLD1,
  r_MOVES1, r_ICONS, r_FEEL5, r_STRUCT, crown2sim/online off+on pass (r_HUNT1 3 / r_RAGE1 1 fail as before).

- ULTFX1 (card, 3 Dec, FX1a): every champion ult winds up 0.5 s first (planted, no stun or shove, the recharge from
  the press, given back on a death or a lost target), a banner with the champion's art (small for enemies who see
  him), the caster's camera in then wide; Eagle's circle red for enemies, Tiger's volley roar / red line / thicker
  arrows / over-the-shoulder, the Hunt's red line and kill freeze, Last Round gulp and belch, no screen tint.
  `render/ultfx.js`, `config/ultfx.js`, `ui/ultsfx.js`. r_ULTFX1 pass.

- POSE1 + SKJ2 (card, 3 Dec): the moves' bodies (pose layer over the clips, `render/rig/posefx.js`, `config/poses.js`):
  Titus's sword up and into the floor, Ram bent lower, Testudo walks; Devi's bow the right way round, volley braced;
  Sigrun's axe from the wolf, roars; Hrolf's horn chug (0.75 s wind-up), belch, toast, Thunder Drop slam. Skjaldborg
  holds (cover, stagger) then breaks (hit, down, +20%). r_POSE1, r_ULTFX1 pass.

- RIDER1 shipped 4 Dec: mounts don't shove champions, steady after a ride-by, side grab on letting Attack go, tackle.
- FX1b shipped 4 Dec: army ults' horn, cheer, quiet bubbles, men marked, caster's camera wide; storm sky, Svin rumble, drum felt.
- NET2 4 Dec: checked on two phones: the new bodies and Testudo's walk show on a joined phone (no change needed).
- FX1c shipped 4 Dec: Thunder Drop cracks, Ram/Riposte held beats, Hunted head mark + red edges, pierce thunks, Round's +.
- FX1d shipped 4 Dec: perfect ride-by flash, parry flash, gate splinters, CAPTURED! column, SLAIN! gold edges.
- HROLF2 shipped 4 Dec: Hrolf two-handed sweeps, belly shove, rammers grip the beam, Gristle bounds on Thunder Drop.
- SEC1 shipped 4 Dec: dependency alerts cleared (npm audit 0 in game/, online/, peersrv); vite 6, wrangler 4, unused aedes and websocket-stream removed. After any npm install, relink playwright (see docs/tickets/SEC1.md). Run store tests one at a time.
- UI1 shipped 4 Dec: RIDER1 had pushed Attack out of its corner over Shield and Eagle (inline position); fixed, plus death card no longer covered by the teammate faces. Lesson: check the pad at 780x360 after any change that touches a button.

## Next (Arjun, 3 Dec): the effects pass and riders, one at a time, each waits for his go
  
All six done 4 Dec. CAM3 (nexus fade) parked until it's an issue. Later: real two-handed axe clips for Hrolf (Blender).

## Shipped 3 Dec
- MOVES1 (card, 3 Dec): a Moves tab on the champion card (Stats · Moves · Army · Lore): six rows per champion with the
  button icon, level, one line, level-1 damage / recharge / reach, aim; tap opens the mounted version and a note. Words
  in `champions/movetext.js` (every new champion needs an entry). Army ult moved off the Army tab. r_MOVES1, r_MENU5,
  r_ICONS, crown2sim/online off+on pass. The lobby pick (not built) reuses it later.

## Agreed, not built (fight feel)
- FEEL6 Sigrun and FEEL8 soldiers shipped (cards). Fight feel: nothing open.

## Open decisions
- Does the bash break a block inside duels?
- Hold-to-aim for mounted specials (discussed, not built).
- Battles on servers (P0.10 report first; Durable Objects free tier, paid $5/month).
- Numbers pass (HP, damage, gold): designer. Skins and shop: after the game. Budget $50, nothing spent.

## Build queue (open)
| Ticket | What | Model |
|---|---|---|
| P0.11 | Matchmake by region first | S |
| P0.4 | Best host | S |
| P0.10 | Server-hosting test; report, Arjun decides | O |
| P0.8 / P0.9 | Fair timing / host hand-over (cut P0.9 if servers) | O |
| Ads | Ad while the match is set up (CrazyGames SDK), never delays the start | S |
| V1b / V3 | Voice on relayed phones (Metered TURN, Arjun's sign-up); non-party teammates | S |
| P0.5 | Cloudflare TURN relay: parked | S |

## Parked task (Arjun 12 Dec): AUDIT after all 9 champions
- Find every abnormality (broken, wrong, ghost, stale, useless, inconsistent, jarring, slow, crashes): soak + ghost
  checks, screen audit, leftover sweep, Gemini outsider review, live error reporting. Card: docs/tickets/AUDIT.md.
  Plan in detail when we get there.

## Before CrazyGames (must, Arjun 15 Nov)
- Cheat-proof results before any ranks/rewards (every phone reports and the server compares, or server battles).
- Online service: origin allowlist instead of CORS `*`; per-connection message rate and size caps.
- Admin page behind Cloudflare Access. Profanity filter; mute and report for voice.
- GitHub secret scanning, Dependabot, branch protection on `main`.

## Open leftovers (small)
- Light far soldier figure still the old look (own ticket). r_SIZE1's drawn sizes read 0 (stale check).

## Known test issues
- Timing flakes seen 4 Dec (pass alone, different check each run): r_ULTFX1 devi, r_RIDER1 slow-rider grab, r_POSE1 Skjaldborg stagger/break count.
- Flaky before FEEL: r_C3k, r_C4. Out of date: r_F17, r_F26, r_F7 (b-d, f fail before FEEL3). Also flaky: r_CASTLE2 (needs an enemy army with spearmen; random champions), r_C5-join, r_F8 (e), r_F22, r_F24.
- After editing src, restart vite (`pkill -f "vite --port 8766"`; `store/t.sh` does it) or tests import a second copy
  of modules and read empty. servers.sh can hang: start vite directly.
- Headless renders can't judge feel; Arjun checks on his phone (851x393 landscape touch for screenshots).

## Arjun's to-dos
- Play the FEEL build on Android and report.
- A full friends match (Gate 1).
- Voice: party of 2 test (V1e) and rejoin test; Metered.ca sign-up (free), then Claude writes V1b with the 2 secret names.
