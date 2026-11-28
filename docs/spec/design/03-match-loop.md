<!-- Mirror of https://claude.ai/artifact/SUEvN88JzLE4qJwtmYHdRP (rev 162, synced 2026-11-28). Read only: the Claude Doc decides. -->

## Match loop

Designed in full in step 2 (queue, lobby, battle flow, results, play again). Agreed so far:

- Every match is 12 players: 4 sides of 3 champions. Solo = you plus 2 random teammates; Duo = you and a friend plus 1; Trio = 3 friends. Bots fill every empty seat. (Today Solo is 1 champion per side: this changes it.)
- A friend, or the next searcher, can take over a bot in its first 2 minutes (as today).
- Each champion can be picked once per side; repeats are allowed across sides, worn in the side's colour.
- Queue (agreed 15 Nov): one Play button; a party is you plus up to 2 friends, always on one side; no accept prompt (anyone away just becomes a bot); solo players are spread so every side has humans; bots fill after about 20 s, nobody waits over 30 s; cancel anytime (the leader's cancel cancels the party); one server region for now.
- Lobby (agreed 15 Nov; pick screen updated 17 Nov, see "Lobby pick" below): 60 s, drops to 5 s once every human has locked; picks at the same time, first to confirm gets the champion, teammates see what you're looking at, taken champions greyed. Lanes are Left, Right and Jungle (Jungle names the job); a default by class; two players may pick the same lane, as in other games; bots take empty lanes. Left and Right build their outer castles; Jungle builds the middle castle and farms both jungle halves. At the start the side may take the middle castle together (more champions capture faster), then split to their lanes, or go straight to their lanes; their choice. Time runs out: a random owned, untaken champion (preferring a class the side lacks) and the open lane. A skin row.
- Lobby drops (agreed 15 Nov): disconnect = a bot holds the seat with your pick, rejoin within 60 s; quit = a bot takes over; 3 lobby quits in a day = a 5-minute queue lock.
- Versus screen (agreed 15 Nov): all 4 sides × 3 champions with party icons; it covers loading, 4 s minimum, 10 s maximum; a slow phone plays as a bot until loaded.
- Champions at launch (agreed 15 Nov): 9 at launch (agreed 17 Nov): 6 free to everyone, two per culture, plus 3 to earn with Silver or buy, each culture's missing class; later champions are earned or bought the same way.
- Battle (agreed 15 Nov): after the versus screen, 3-2-1, horn, gates open at 0:00. Warnings at 4:30 (Sceptre in 30 s) and 7:30 (Crown); the clock turns red in the last 60 s and the music builds. Online, Pause becomes Menu (settings, leave); a real pause only in practice against bots. No surrender.
- Leavers (agreed 15 Nov): a bot takes over at once; rejoin any time while the battle runs; back within 60 s = no penalty; otherwise no rewards and a leaver mark; 3 marks a day = 5-minute queue lock, then 15. If every human leaves, the match is cancelled: no rewards and no rank change.
- End and placings (agreed 15 Nov): every match ends at 10:00; only champions can take the Crown (soldiers can't). Placings 1st–4th go by total points; the Crown gives 8 points and its buffs, is owned for the rest of the match, and never ends it. Ties: points from castles held, then champion kills, then who reached the score first; never a shared place.
- Results (agreed 15 Nov), the same screen for every teammate: placing banner (3 s); the board of all 4 sides and how each scored; your stats and match rating; the best player and the best teammate on each side; your rank points change; a like for teammates; rewards (account XP, currency, season pass) by place, 1st 100%, 2nd 70%, 3rd 50%, 4th 40%, plus a first-win-of-the-day bonus (numbers in step 3); Add friend beside every human.
- Stats (agreed 15 Nov): the ones people talk about later and use to track progress: points won for the side, kills, deaths, assists, soldiers killed, soldiers lost, castles taken and held, objectives (Sceptre, nexus, Crown), damage, teamwork. A match rating out of 10, from skill only: points contributed 35% (objectives count through points), champion kills and assists against deaths 25%, army 25% (enemy soldiers killed and soldiers recruited against soldiers lost: a good general keeps his army alive), teamwork 15% (objective assists, kill assists, and cover: damage to enemies attacking a teammate). Gold is not counted. Place doesn't matter; a 10 is a perfect game: an average game is about 6.0, 9+ is the top 5%. Shown to one decimal.
- Play again (agreed 15 Nov): re-queues the same party; parties stay together after every match. The ad slot (later) sits after the results, before the next queue, never before the results.

**Lobby pick** (agreed 17 Nov). 60 s, landscape; lane and champion picked together.

- Top bar: timer and the side's 3 slots, each showing that teammate's hover live, then their lock.
- Left: class filter tabs (All, Vanguard, Striker, Raider).
- Centre: picture grid of portraits; owned in colour, not owned greyed with lock and price, free-rotation badge, taken by a teammate dimmed with their name.
- Right: the selected champion's 3D model, stat bars, skin row, Lock.
- Under the grid: lane chips Left / Right / Jungle, default by class (Raider: Jungle), changeable until the timer ends.
- Flow: your main highlighted on open (one tap to lock); once every human has locked, 5 s left for skin and lane (one lock alone never cuts the time); bots pick last, filling an empty lane and a missing class; side voice and quick pings ("I'll jungle", "Swap lane?", "Need a Vanguard"); time out: main, backup, then a random owned champion of a missing class. First to lock wins a champion; lanes may be shared; a leaver's seat is held by a bot.
