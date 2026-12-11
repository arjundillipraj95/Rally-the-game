<!-- Mirror of https://claude.ai/artifact/SUEvN88JzLE4qJwtmYHdRP (rev 170, synced 2026-12-09). Read only: the Claude Doc decides. -->

## Champions

Nine launch champions (agreed 17 Nov): six free, two per culture and two per class, plus three to earn or buy, each culture's missing class. Each brings an army type and changes it in one way; every champion has a mount, used as today. Full kits are designed in step 4.

### Champion template (agreed 15 Nov)

Every champion card fills these fields, in this order.

| Part | Fields |
|---|---|
| Who | Name; class; origin (culture and home); lore; looks; voice and personality (3–4 sample lines) |
| How they fight | Primary weapon; mount; basic hits (3-hit combo); special attack 1; special attack 2; champion ult |
| Their army | Soldiers to recruit; army upgrades (what upgrades 1 and 2 give each unit); influence on army (the one way they change it); army ult |
| Growth and balance | Level path (shared, below); stats against the baselines below; strong and weak against (set by class) |
| Build | Edge cases (the owner raises them); build cost (new clips, models, effects) |

The full checklist a new champion goes through, from looks to ship:

**Mount.** Every champion has a mount, used as today (Ride): a horse by default, another animal where the lore calls for it.

**Level path**, the same for every champion. Each level costs more; an average player ends at 8 or 9; 10 is for exceptional games. XP: soldier 6, champion 60 (more if above your level), camp 40, buff camp 80, castle capture 100 shared, Sceptre 200, a trickle near objectives. Respawn: 5 s at level 1 to 12 s at level 10. Levels without an unlock are stats only.

| Level | XP to the next | Average time reached | Unlocks |
|---|---|---|---|
| 1 | 100 | Start | Basic hits |
| 2 | 120 | 0:35 |  |
| 3 | 200 | 1:15 | Special attack 1 |
| 4 | 230 | 2:20 |  |
| 5 | 280 | 3:35 | Special attack 2 |
| 6 | 320 | 4:40 |  |
| 7 | 360 | 5:45 | Champion ult and army ult |
| 8 | 400 | 7:00 |  |
| 9 | 440 | 8:15 |  |
| 10 | Max | 9:40 (strong players about 8:30) |  |

**Health baselines**, as a share of one infantryman. Damage: an infantry hit 20%, an arrow 10%, a champion hit 34%; a hit from behind 1.5×.

| Unit | Health | Infantry hits to kill | Champion hits to kill (from behind) |
|---|---|---|---|
| Infantry | 100% | 5 | 3 (2) |
| Archer | 60% | 3 | 2 (2) |
| Cavalryman | 80% | 4 | 3 (2) |
| Cavalry horse | 130% | 7 | 4 (3) |
| Champion's horse | 200% | 10 | 6 (4) |
| Champion | 400% | 20 | 12 (8) |

Also (agreed 15 Nov): swordsman 100%, as infantry; stone thrower 300% (15 infantry hits, 9 champion hits, 6 from behind).

**Counter rule.** A weapon's edge does 120% damage: spears on horses (champions' spears too; infantry only once they carry spears, from upgrade 1), arrows on infantry, cavalry on archers. It hits the horse, not the rider, and stacks with the brace and gallop rules. Bot tests tune it: if the counter wins equal-gold fights clearly more than 60/40, lower it toward 110%.

### Base champion, budget and guardrails (agreed 17 Nov)

Players see plain numbers; balance is worked in percentages behind them. An infantryman has 100 health, so every number reads against a soldier.

| Stat | Base champion | Floor | Ceiling | Shown as |
|---|---|---|---|---|
| Health | 400 | 280 | 560 | Number; health bar ticked every 100 (one tick = one soldier's life) |
| Damage a hit | 30 | 20 | 45 | Number |
| Attack rate | 1.4 a second | 1.0 | 2.2 | Hits a second |
| Damage per second | 42 (damage × rate) | 34 | 52 | The Attack bar |
| Reach | Melee 1.3 m; ranged 14 m | 1.1 / 10 m | 2.0 / 16 m | Metres |
| Speed on foot | 6.2 m/s | 5.6 | 7.2 | m/s |
| Horse | 11.2 m/s | 10.0 | 12.5 | m/s |
| Army | 4 to start, +4 a middle castle, +3 an outer castle | 10 at 3 castles | 18 at 3 castles | At start / at 3 castles |
| Influence | Soldiers follow their champion (below) |  |  | One line |

Today's captain for comparison: 380 health, 32 a hit at 1.67 a second (54 per second), 6.2 m/s on foot, 11.2 m/s riding. The code's infantryman moves from 95 to 100 health so shown numbers are exact; a footman hits 20, once every 0.95 s.

**Budget.** A champion is the base, then its class shift, then its own tweaks in 5% steps. Every plus is paid by a minus: the total stays at 0, give or take 5%. Less damage a hit comes either with a faster attack rate (same damage per second, free) or with less damage per second paid back elsewhere (Titus: 30 × 1.2 a second, paid back with 480 health).

**Guardrails** (same level; a champion outside them is rejected):

- Every stat inside its floor and ceiling (table above): a hard limit, no exceptions
- Budget total 0, give or take 5%; ranged reach counts +30%, and is paid with health and speed, not with damage
- Hits to kill a footman follow from the numbers (Titus 4, Sigrun 4, Devi 5 arrows); no rule of its own
- Basic-only duels keep the class loop: Raider beats Striker, Vanguard beats Raider, Striker beats Vanguard only at range; no duel shorter than 6 s
- A full ability combo takes at most 50% of a champion's health within 2 s; up to 60% when it needs a skill condition (a wall slam, from behind, a target cut off from her army); a Raider on a Striker with a skill condition up to 80%, and a kill only when she is already hurt (the joust below 35%). A champion at full health always gets a beat to react (agreed 17 Nov)
- Every champion keeps its class weakness
- Win rate 45–55% in bot tests, 47–53% live; outside that, adjust in 5% steps

**Classes against the base** (agreed 17 Nov). Vanguard: tough and slow, melee. Striker: the ADC, full damage at range, fragile and slower. Raider: assassin and jungler, high damage, low health, the fastest horse; class trait +20% damage to neutral camps (outside the budget).

|  | Titus (Vanguard) | Devi (Striker, ADC) | Sigrun (Raider, assassin and jungle) |
|---|---|---|---|
| Health | 480 | 300 | 320 |
| Damage × rate | 30 × 1.2 (slow, heavy) | 24 × 1.75 (arrows) | 26 × 1.8 (quick) |
| Damage per second | 36 | 42 | 47 |
| Reach | 1.4 m (shield arm) | 14 m | 1.3 m |
| Foot / horse | 5.9 / 11.2 m/s | 5.9 / 11.2 m/s | 6.5 / 12.1 m/s |
| Footman dies in | 4 hits | 5 arrows | 4 hits |
| Budget | +1 | 0 | +5 |

Basic-only duels: Sigrun beats Devi (6.4 s to 7.6 s); Titus beats Sigrun (8.9 s to 10.2 s); Devi beats Titus only by keeping range (up close 8.3 s to 11.4 s).

**Where players see it.** A champion's page (from the main screen) and a tap on a picture in the lobby show Health, Damage, Attack rate, Reach, Speed, Army and Difficulty (stars), each a number with a bar (Attack bar = damage per second, Toughness bar = health), plus the class icon, a Melee or Ranged tag and the champion's lore (Arjun, 17 Nov). Bars are worked out from the real numbers. Floating damage numbers show on hits, as in Unite; off for soldier-on-soldier hits.

**Soldiers follow their champion** (Arjun, 17 Nov; replaces the army shift and influence on army). Neutral soldiers are the baseline. A champion's soldiers take every stat by his own share off the base champion: health, damage a hit, attack rate, speed on foot and reach (a ranged champion: his range for his archers). Every soldier type keeps one set of animations and moves for all champions; upgrades add their step on top. On budget by construction, since the champion is. Shown on the champion's page and in the lobby beside his own stats, with ▲ and ▼ marks. Neutral soldiers use the same new bodies, in grey (18 Nov: no more cartoon look).

| Champion | Health | Damage a hit | Attack rate | Speed | Reach |
|---|---|---|---|---|---|
| Titus | +20% | 0 | −14% | −5% | +8% |
| Devi | −25% | −20% | +25% | −5% | 0 (range 0) |
| Sigrun | −20% | −13% | +29% | +5% | 0 |

**Attack rate** (agreed 17 Nov): the sword combo slows to the champion's rate (base 1.4 hits a second over the combo, the 42 a second counts plain hits; the spin finisher (1.5×) stays the combo's reward on top, the same for every champion); players and computer champions swing at the same rate. Today: a player's combo 0.36 / 0.36 / 0.62 s (about 2.2 a second), a computer's 0.6 s.

**Main and backup champion** (agreed 17 Nov). Settings → Champion sets your main and a backup (also ★ Set as main on a champion's page); only owned champions; the main starts as Titus; saved on the account. Your main stands on the home screen in your skin, friends either side in set spots with names; two players with the same main both show, with a note "2 × Titus: one of you picks another in the lobby". In the lobby your main is highlighted first (one tap to lock); if a teammate locked him first, your backup is highlighted. Time runs out: main, else backup, else a random owned champion of a class the side lacks. Training and bot games use your main. Bots play a mix of the 6 free champions.

### Titus, Roman Vanguard (agreed 15 Nov)

The first champion card: a shield-and-sword defender who protects his army and locks it into a testudo.

| Field | Titus |
|---|---|
| Name | Titus Cassius |
| Class | Vanguard (defender) |
| Origin | Roman |
| Lore | Eldest son of Lucius Cassius, a beloved consul-general who died mysteriously. The Senate banished his family; Titus swore to return to Rome only with the Crown. He still loves Rome. |
| Looks | Agreed 17 Nov: broad, heavy silhouette with the tall curved scutum as his signature; banded Roman armour, darkened and worn by exile, over a red tunic; a new helmet (to design) with a side-to-side centurion crest and open cheek guards; about 35, short dark hair, stubble, a scar through one eyebrow, stern but not cruel; his family's spread-winged eagle on the shield instead of SPQR; a plain, well-used gladius; a worn belt pouch; an eagle standard beside him in the lobby. Team-colour areas stay the same for every champion (cloak and the shared ones). His soldiers: plain versions of him, front-to-back crests, the same shield face simpler |
| Voice | Righteous and commanding, with dry humour (lines below) |
| Primary weapon | Gladius and scutum (sword and shield) |
| Mount | Roman battle horse (agreed 17 Nov). Riding fast: today's ride-by hit; slow or standing: basic attack only. From the saddle: Ram of Cassius is a horse charge with the scutum forward, 8 m (same effect; braced spears stop the horse and hit it 20% harder; he stays mounted); Shield of Cassius covers him and the horse, the zone behind shrinks to 4 m, the horse slows to 70%; Eagle's fall is a leap off the saddle and the horse trots back. Horse rules (every champion): a dead horse returns after 30 s; an unridden horse heals, slower than champions in a castle; a called horse runs from the base along the path he took, and can be hit on the way (no other call cooldown); on his death the horse's and the ult's remaining recharge halve |
| Basic hits | Slash, slash, shield bash (agreed 17 Nov): 30, 30, then the bash as his boosted attack, 1.5× (45) like every champion's third hit, with a 0.45 s stagger on soldiers and champions; no hit freeze, no guard break, no beat bonus. A full combo kills a neutral footman; about 11 hits (9 s) kill a base champion |
| Special attack 1 (level 3) | Ram of Cassius (agreed 17 Nov): tap rushes the way he faces, drag aims; the 5 m path shows first. 0.15 s wind-up, then 5 m in about 0.35 s. Soldiers in the path: 20 damage, shoved aside, stumble 0.3 s, nobody flies. The first champion hit: 35 damage, knocked back 2 m, stunned 0.5 s; the rush ends on him. Knocked into a wall, gate or rock: double damage (70) and a 1 s stun. Walls and gates stop it (no damage to them). A braced spear line stops it too, but it still lands: the front spearmen take its damage and their brace breaks (they stumble 0.3 s); he takes no spear damage. From the saddle: one tap drops him and he rushes. Recharge 6 s; damage grows 5% a level |
| Special attack 2 (level 5) | Shield of Cassius (agreed 17 Nov): tap raises the scutum for up to 4 s, tap again drops it early. Blocks everything from a 120° front arc (hits, arrows, special attacks, castle shots), each shown as Blocked with a thud; allies in a 6 m zone behind him are covered too, shown shaded; his soldiers on Follow move into it. He can't attack; he moves at 70% and can back off. Sides and back land fully. Any ult (champion or army ult) breaks the shield and lands at 30% of its damage. Recharge 10 s from when it drops |
| Champion ult (level 7) | Eagle's fall: drag to aim at any unit or champion (tap aims at the nearest champion); he leaps up to 10 m. The landing deals 25% of a champion's health within 4 m, staggers enemy champions 0.5 s with a shove of about 1.5 m away from the landing (not a knockdown; EAGLE2, Arjun 11 Dec) and knocks soldiers down for 1 s. He lands shield up: allies within 4 m take 20% less damage for 4 s. Agreed 17 Nov: a 0.2 s crouch while a gold 4 m circle marks the landing for everyone; an arc of about 0.8 s, 3 m high, cloak flared like wings, an eagle's shadow ahead; a shield-first slam with a dust ring; about 1.2 s in all. 100 damage to champions (a base champion's quarter, +5% a level), 40 to soldiers. In the air he can be hit but takes 50% less, and nothing stops him. Recharge 60 s |
| Soldiers to recruit | Spearmen and archers only |
| Army upgrades | Spearmen: Hastatus, then Princeps, then Triarius. Archers: Tiro, then Sagittarius, then Cretan archer. What each upgrade does follows the Units table (spearman: javelin and reach, then heavy armour; archer: volley from the walls, then marksman); every tier changes the look. Tier looks (18 Nov): each tier a new armour colour and one change of clothes on the same body; spearmen: Princeps a darker breastplate and red crest, Triarius bronze armour, greaves and a cloak; archers: a leather cap, then a bronze helmet and a bigger quiver |
| Influence on army | His soldiers follow his stats (+20% health, −14% attack rate, −5% speed, +8% reach). Shield discipline (his soldiers within 15 m take 15% less from the front, arrows too): open, Arjun to decide |
| Army ult (level 7) | Testudo march: shields lock over the army and everyone heals 25%; the block marches to the marked point, about 10 m over 4 s, to a war drum (shortened from 12 m over 6 s, 15 Nov). Answers: it faces forward, so flanks and back are open; stones do half damage and fire pots land; arrows do nothing; basic attacks can't break it; a horse charge into it stalls. Agreed 17 Nov: its own button with a meter ring (fills as the horn does); tap marches 10 m ahead, drag places the end point like today's Hold drag. His soldiers within 15 m form up in 0.6 s (clack, heal 25%), march 4 s to the drum and end with a shout that shoves enemies in front 1 m. Titus is not part of it: he fights on his own. Any enemy ult hitting its front lands at 30% and doesn't break it (one rule for every shield; replaces arrow storm doing nothing) |
| Level path | Shared (Champion template) |
| Stats | Health 480; 30 damage a hit at 1.2 a second (36 a second: slow and heavy); reach 1.4 m; 5.9 m/s on foot, 11.2 riding (see Base champion) |
| Strong and weak against | By class (Vanguard) |
| Edge cases | His shield doesn't stop army ults; the Ram stops at walls and gates; if the Eagle's fall target dies mid-leap he lands on the marked spot; nothing interrupts the leap once he is in the air |
| Build cost | About 9 new clips: slash, slash, shield bash, the ram, walking shield up, the leap, and the testudo form-up and march for his soldiers |

**Titus's lines** (dry humour; he loves Rome):

- I would have built Rome in a day.
- Rome forgot. Rome will remember.
- For my father!
- The eagle goes where I go. Keep up.
- Hold the line. I'll be back to inspect it.
- Exiled, not defeated.
- The Senate sends its regards. I return them.
- A Cassius never retreats. He relocates.
- Shields up. Opinions down.
- The Crown, then home. In that order.

**His army's lines**, 50 by what is happening. At most one army line every 8 s; the chant plays only on a champion kill.

| Moment | Lines |
|---|---|
| Follow and march (5) | Move, move, spears! · Left, right, left. Mostly left. · Wherever he goes, we go. Sadly. · Keep pace with the general! · My feet signed up for this. I didn't. |
| Charge (5) | For Titus! For Rome! · Pila first, questions later! · Charge! Wait, all of us? · Into them, lads! · Last one there carries the eagle! |
| Hold (4) | Spears down! Brace! · We hold. It's what we do. · Nobody passes. Nobody. · Plant your feet, Marcus! |
| Testudo march (5) | Testudo! · Shields up, heads down! · Lock them tight, I can see daylight! · Step. Drum. Step. Drum. · Arrows? We don't hear arrows. |
| Titus kills a champion (4) | Go Titus! Go Titus! Go Titus! · Did you see that?! · That's our general! · Rome remembers that one. |
| Titus falls (3) | The general's down! · Hold until he's back! · He's only resting! |
| Titus returns (3) | He's back! Look busy! · The general rides again! · Told you he was resting. |
| Castle taken (5) | The castle is ours! · Raise the eagle! · Nice walls. We'll keep them. · Somebody tell the Senate. · Another one for Rome! |
| Castle under attack (4) | They're at the gate! · To the walls! · We'll be back for it! · Not our castle! Not today! |
| Upgraded (3) | New shields! Finally! · Promoted! Same pay. · Triarii now. Show some respect. |
| Archers (3) | Loose! · Aim for the shiny ones! · Cretan arrows, Roman targets. |
| Low morale or rout (3) | Back! Back! · This is a tactical walk! · Regroup on the eagle! |
| Sceptre and Crown (3) | The Sceptre! Grab it! · The Crown! Up the mountain! · Titus, Crown, home. In that order. |

### Devi, Chola Striker (agreed 15 Nov)

An archer and the siege champion: she breaks gates and punishes anyone who stands still.

| Field | Devi |
|---|---|
| Name | Devi |
| Class | Striker (fighter) |
| Origin | Chola, from Thanjavur |
| Lore | Daughter of a Chola sea captain lost at sea. The old Chola queen was the only bearer ever to give the Crown back; Devi wants it, to learn why |
| Looks | Agreed 18 Nov: lean and quick, about 28; the tall recurved horn-and-bamboo bow with brass tips is her signature; no helmet, a long black braid threaded with gold rings; dark skin, kohl-lined eyes, a confident half-smile; fitted leather vest with brass studs, small brass shoulder plates, brass arm guards, wrapped trousers, sandals and greaves; the silk sash (waist and one shoulder) is her team-colour area; the Chola tiger on her bow grip and belt buckle; temple-style gold earrings; her father's small brass ship's compass at her neck; leather quiver, dark fletching. Horse light and fast, brass tack, tasselled bridle. Her archers: plain versions of her, leather caps, simple bows. (No urumi; that went to Varma.) |
| Voice | Sharp and proud, with dry humour (lines below) |
| Primary weapon | Chola bow |
| Mount | Southern war horse; same riding rules as Titus: at a walk she shoots from the saddle, riding fast one ride-by shot, a special dismounts her (agreed 18 Nov) |
| Basic hits | Arrows at the nearest enemy within 14 m (agreed 18 Nov); sticky on a champion she has hit while he stays in range; setting "Champions first" (off by default). Arrows fly about 40 m/s and home in; walls stop them, a raised shield blocks them from the front. The third shot is two quick arrows of 18 each (36, her 1.5× boosted hit), no stagger. Shooting on the move (agreed 18 Nov): she walks while drawing and plants her feet 0.2 s to loose each arrow, so she moves at about 65% (3.8 m/s) while firing; let go and she runs at full speed. Titus closes at about 2.1 m/s and takes about 270 on the way in; his answers are the Ram, the Shield and Eagle's fall |
| Special attack 1 (level 3) | Piercing shot (agreed 18 Nov): drag to aim, an 18 m line shows first; 0.25 s draw; goes through everything in the line: 50 to champions, 30 to soldiers, all slowed 30% for 1.5 s; a galloping horse hit stops dead 0.5 s (rider stays on); a front block (Titus's shield) stops it. Recharge 7 s |
| Special attack 2 (level 5) | Evade (agreed 18 Nov): a 5 m dash in 0.2 s the way you drag (tap: away from the nearest enemy); nothing hits her during it; can't pass walls. Recharge 8 s |
| Champion ult (level 7) | Tiger's volley: she plants her feet and fires a continuous stream of arrows in the aimed direction for 2.5 s, like Decidueye's ult; she can turn to aim but not move; each arrow hits the first unit in line; about 40% of a champion's health if all land. Agreed 18 Nov: 20 arrows over 2.5 s down an 18 m line, 8 each (160 if all land); she turns up to 90° a second; a stun or knock-up ends it; a front block stops it. Recharge 60 s. Worst 2 s with Piercing shot: 178, 44% of a base champion |
| Soldiers to recruit | Archers and stone throwers |
| Army upgrades | Archers: Villalar, then Agni Villalar (fire arrows, ×3 against gates, towers and throwers), then Vil Veeran (longbow, 26 m). Stone throwers: fire pots, then reinforced |
| Influence on army | Her soldiers follow her stats (−25% health, −20% damage a hit, +25% attack rate, −5% speed) |
| Army ult (level 7) | Arrow storm: every archer fires at one 10 m area for 4 s; fire arrows set the ground burning; her stone throwers fire too. Answer: a 2 s warning marker; get out |
| Level path | Shared (Champion template) |
| Stats | Health 300; arrows of 24 at 1.75 a second (42 a second, the ADC); reach 14 m; 5.9 m/s on foot, 11.2 riding (see Base champion) |
| Strong and weak against | By class (Striker) |
| Edge cases | A front block (Titus's shield) stops Piercing shot and Tiger's volley; arrows stop at castle walls; Evade can't pass walls; stone throwers can't hit within 10 m; a testudo takes nothing from Arrow storm arrows, only from her stones |
| Build cost | Bow model; draw, shoot and double-shot clips; piercing shot; evade; the volley stance; the stone thrower unit (designed, not built); duel set (18 Nov): about 5 clips (stab, stab, crossed double stab, Heavy, crossed-arrows block) plus the 0.5 s bow-to-arrows flourish. Duels (agreed 18 Nov): she slings her bow on her back and fights with two arrows held like daggers, at her own quick rhythm, under the shared duel rules; she puts them back when it ends |

**Devi's lines:**

- The queen gave it back. I won't.
- My father sailed for the horizon. I aim past it.
- One arrow. One answer.
- Too slow. Try again.
- Thanjavur sends its greetings. Sharply.
- Stand still. It's kinder.
- The sea taught me patience. The bow taught me the rest.
- I don't miss. I wait.
- Walls are just patience in stone.
- The Crown, then the sea.

**Her army's lines** (one every 8 s at most; the chant only on a champion kill):

| Moment | Lines |
|---|---|
| Follow and march (5) | Bows up, keep up! · Walking again. Lovely. · Stay behind the lady with the bow! · Quivers full, feet tired. · Follow Devi, not the river! |
| Charge (4) | Loose and advance! · For Devi! For the Cholas! · Closer! They can't hit back from there! · Arrows first, apologies never! |
| Hold (4) | Plant and draw! · We hold. They come to us. · Nobody crosses the line! · Steady, steady... now! |
| Arrow storm (5) | The sky is ours! · Fill the sky! · Every arrow! Every one! · Look up, friends! No, not you. · Rain, Chola style! |
| Stone throwers (4) | Load the pot! · The wall's going down! · Stand clear, it's heavy! · That gate looked better standing. |
| Devi kills a champion (5) | Devi! Devi! Devi! · Did you see that shot? · Straight through! · That's our Devi! · One arrow, one answer! |
| Devi falls (3) | Devi's down! · Cover her spot! · She'll be back, angrier. |
| Devi returns (3) | She's back! Quivers up! · Told you. Angrier. · The captain's daughter returns! |
| Castle taken (5) | Raise the tiger flag! · The castle is ours! · Thanjavur would be proud! · Fine walls. Better with us on them. · Another for the Cholas! |
| Castle under attack (4) | To the walls! Bows ready! · They're at the gate! · Pots on the gate! · Not today! |
| Upgraded (4) | Fire arrows! Finally! · Longer bows, longer reach! · Promoted! Same rice. · We aim further now. Mind your heads. |
| Low morale or rout (2) | Fall back to the bows! · Run now, aim later! |
| Sceptre and Crown (2) | The Sceptre! Cover the runners! · The Crown! Up the mountain! |

### Sigrun, Viking Raider (agreed 15 Nov)

A mounted raider who strikes fast, plunders and hunts lone champions.

| Field | Sigrun |
|---|---|
| Name | Sigrun |
| Class | Raider |
| Origin | Viking, from Hedeby |
| Lore | A shieldmaiden who claims the jarl who sailed a frozen sea was her ancestor; she wants the Crown to prove the saga true |
| Looks | Braids, mail, a fur cloak, a painted round shield on her back, a bearded axe |
| Voice | Wild and cheerful, with dry humour (lines below) |
| Primary weapon | Bearded axe |
| Mount | Shaggy Nordic horse; she fights from the saddle (the Raider's identity) |
| Basic hits | Slash, slash, cleaving slash |
| Special attack 1 (level 3) | Charge: a charge on horseback; a short leap when she has no horse |
| Special attack 2 (level 5) | Spin: 2–3 s of area damage on foot, moving in or out; pressed while mounted, she jumps down into it |
| Champion ult (level 7) | The joust (horseback only): locks onto a champion within about 25 m, with a visible lock-on line so the target can try to run. A mounted target is unhorsed for certain; a target on foot below 35% health is killed; above it, a heavy hit |
| Soldiers to recruit | Swordsmen and cavalry. A cavalryman takes 2 army places and becomes a swordsman when his horse dies |
| Army upgrades | Swordsmen: Dreng, then Karl, then Hirdman. Cavalry: Rider, then Raider, then Jarl's rider. What each upgrade does follows the Units table (swordsman: pursuit, then mail; cavalry: lances, then barding) |
| Influence on army | Her soldiers follow her stats (−20% health, −13% damage a hit, +29% attack rate, +5% speed) |
| Army ult (level 7) | The wedge: riders form a wedge behind her (about 1 s warning), then charge for about 3 s; braced spears don't stop it; riders take a quarter of the usual horse damage. Answers: read the form-up and get away; a testudo march head-on stops it |
| Level path | Shared (Champion template) |
| Stats | Health 320; 26 damage a hit at 1.8 a second (47 a second); reach 1.3 m; 6.5 m/s on foot, 12.1 riding; +20% to neutral camps (Raider trait) (see Base champion) |
| Strong and weak against | By class (Raider) |
| Edge cases | If her horse dies she fights on foot until the replacement arrives (30 s, as today); Charge becomes the leap and the joust is greyed until then; the joust is cancelled if she is unhorsed before contact; braced spears stop her Charge and hurt her horse; her axe gets no spear bonus; Spin doesn't hit through walls |
| Build cost | Axe model; slash and cleave clips (mounted and on foot); the leap; the jump-down spin; the joust; the cavalry unit (designed, not built) |

**Sigrun's lines:**

- Hold on to something.
- I'll be gone before you're angry.
- The saga needs an ending.
- My ancestor sailed a frozen sea. I'm only riding up a mountain.
- The skalds will need a longer song.
- Fast is a kind of armour.
- Your castle looked lonely.
- Run. It makes the song better.
- Hedeby wasn't built by waiting.
- I came for the Crown. The gold is a bonus.

**Her army's lines** (one every 8 s at most; the chant only on a champion kill):

| Moment | Lines |
|---|---|
| Follow and ride (5) | Ride, ride! · Keep up with her, if you can! · Wherever she goes, it's fast. · My horse wants a holiday. · Follow the braids! |
| Charge (5) | For Sigrun! · Into them! · Hooves first, questions never! · Last one in buys the mead! · Make some noise! |
| Hold (3) | Hold! Hold! Why are we holding? · Swords ready! · Stand firm, for once! |
| The wedge (5) | Wedge! Form the wedge! · Point first! · Knee to knee! · Don't stop for spears! · Through them, not around! |
| Plunder (3) | Gold! Pick it up later! · That one had coins! · Raiding is just shopping, faster. |
| Sigrun kills a champion (5) | Sigrun! Sigrun! Sigrun! · Put that in the saga! · Did you see that?! · That's our shieldmaiden! · Next verse! |
| Sigrun falls (3) | She's down! · Hold till she's back! · She's only napping! |
| Sigrun returns (3) | She's back! Ride! · The saga continues! · Told you. Napping. |
| Horse lost (2) | Lost my horse! Still got my sword! · Walking's for farmers! |
| Castle taken (5) | The castle's ours! · Raise the raven banner! · Nice walls. Ours now. · Check the cellars! · Another for Hedeby! |
| Castle under attack (3) | They're at the gate! · To the castle! · Not our castle! |
| Upgraded (4) | New horse! Same smell. · Hirdman now! Bow, peasant! · Better swords! Finally! · Promoted! Same mead. |
| Low morale or rout (2) | Ride away! Ride away! · This is a tactical gallop! |
| Sceptre and Crown (2) | The Sceptre! Grab it and ride! · The Crown! Up the mountain! |

**Classes.** Vanguard is melee and tough, Striker is ranged, Raider is fast (agreed 17 Nov; the Unite model, so the class tells a player how a champion plays). A melee damage class may come later as a fourth class.

| Champion | Culture | Class | Army | Launch |
|---|---|---|---|---|
| Titus (agreed) | Roman | Vanguard | Spearmen and archers; testudo | Free |
| Hrolf | Viking | Vanguard | Shield huscarls | Free |
| Devi (agreed) | Chola | Striker | Archers and stone throwers | Free |
| Otho, Roman Striker | Roman | Striker | Pilum javelins and a hand ballista | Free |
| Sigrun (agreed) | Viking | Raider | Swordsmen and cavalry | Free |
| Varma | Chola | Raider | Urumi; light horse | Free |
| Chola temple guard (name to come) | Chola | Vanguard | To design | Earn or buy |
| Viking axe-thrower (name to come) | Viking | Striker | Throwing axes; to design | Earn or buy |
| Roman Raider (name to come) | Roman | Raider | Light cavalry; to design | Earn or buy |

**Champion rulebook** (every champion must pass):

- Same slots: 3-hit combo attack with target snap, 2 abilities, champion ult, army ult (morale).
- One job per ability, explainable in one sentence.
- Every ability shows its area on the ground first; wind-up 0.3 s or less; moves can cancel into each other.
- Every hit: hit-stop, flash, sound, camera kick, in three set strengths.
- Never locked in place over 0.5 s (ults aside); no stun over 1 s; everything dodgeable or blockable.
- Each champion changes their army in one way.
- Built from a shared library of ability blocks (dash, cone, circle, projectile, buff, summon); one data file per champion under 300 lines; numbers in config tables.
- Cost cap per champion: one shared skeleton, a fixed limit on new animation clips.
- Animation decides how a move looks; code decides what it does and where it points (hit timing from the clip, turn-to-target, head and chest look-at). Never bend a weapon in code to fix a clip: rotate the body, or fix or replace the clip.

**Levels.** Champions level 1–10 from XP in each match, by the shared level path in the Champion template above (agreed 15 Nov). Gold never buys champion power.

The old unlock table (ability upgrades at levels 4 and 7, a level-10 final buff) was replaced on 15 Nov. Open: whether level 10 keeps a final buff.

Respawn grows with level: 5 s at level 1 to 12 s at level 10.

**Army size** is a champion stat, from the castles the side holds, with no cap (agreed). Each champion sets its own numbers in its kit, along this guide:

| Class | Start | Each middle castle | Each outer castle | With 3 castles |
|---|---|---|---|---|
| Vanguard | 5 | +5 | +3 | about 16 |
| Striker | 3 | +3 | +3 | 12 |
| Raider | 3 | +3 | +3 | 12 |

Every castle counts in full for every champion on the side. The 12 castles bound the whole map at about 160 soldiers. If a lost castle leaves an army over its size, its soldiers stay; it just can't recruit until it is under.

**Aura** was dropped (15 Nov): each champion's influence on army does that job.
