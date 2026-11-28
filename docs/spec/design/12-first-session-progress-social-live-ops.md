<!-- Mirror of https://claude.ai/artifact/SUEvN88JzLE4qJwtmYHdRP (rev 162, synced 2026-11-28). Read only: the Claude Doc decides. -->

## First session, progress, social, live ops

Designed in step 3, after the match loop: the first session (first 10 minutes to first win), the progress loop (account level, champion unlocks with earned currency), the social loop (friends, Duo and Trio, clans later; an account and profile that keeps progress and friends on any device, agreed) and live ops (seasons, the Crown waking on a new peak, new cultures).

### First launch to first win

Agreed 15 Nov. A new player is in a real battle within about 3 minutes and very likely wins it, without a rigged result.

- Launch: accept terms, pick a nickname, then a choice: Training (under 2 minutes) or Straight to battle. No menu first.
- Training, at the foot of the mountain, as the Roman champion: move, attack, an ability, order the army (Charge, then Hold), take a castle. One step at a time; each ends the moment it is done once; no text walls. A horn leads into the first battle.
- First battle: a full 10-minute Crown match against easy bots, labelled "Training battle"; two bot teammates; champion pre-picked; one lobby tip. The Sceptre and Crown are taught by the existing 4:30 and 7:30 warnings.
- After it: results with a big first-win reward. The home screen opens in stages: Play and Friends first; shop and pass after match 2; seasons after match 3.
- Matches 2–5 are normal online matches; bots filling other sides play on easy. Bots are never hidden as humans and wins are never scripted.

**Training stays optional:** a Training card sits on the home screen until account level 5, then lives in Settings only.

**Edge cases.** Opening a friend's invite link: nickname, then straight into that friend's party; training is offered afterwards. App closed mid-training: resume at that step. Losing the first battle: normal rewards; the first-win reward waits for the first win. Today's players moved into accounts: skip all of this. Server down: training and the training battle work offline.

### Level, rewards and ranked

Agreed 15 Nov. Account level rewards time played; rank rewards skill; nothing ever gates gameplay.

**Account XP per match** = 100 × placing share (100 / 70 / 50 / 40%) + 5 × match rating. First win of the day doubles XP and currency for that match. Level 2 takes about 2 matches; levels 20–30 about 10 each; no cap, and every level past 30 gives a small reward box. Every level pays currency (Part 3); every 5th level a cosmetic (banner, title or avatar frame; an army skin piece at 15 and 30). The level-up plays on the results screen after the placing; each player sees only their own. Training battle pays in full; practice vs bots pays 25%, at most 5 a day.

**Who gets rewards and rank points:** only a player who was in the battle for at least 8 minutes and is in it at the end. Leavers get none (plus −30 RP and the agreed marks). If every human leaves, the match is cancelled.

**Ranked.** Every online match is ranked, from one Play button and one queue; training and practice are not. Seasons run 3 months; the first is Launch Season.

| Part | Rule |
|---|---|
| Tiers | Recruit, Soldier, Veteran, Captain, General, Warlord; 3 divisions of 100 RP each; the top 100 Warlords are Crownbearers, live on the leaderboard |
| Placement | First 5 matches; the rank shows after the 5th |
| RP per match | 10 × (match rating − 5) + placing bonus (+5 / +2 / −2 / −5). Example: 1st with 7.3 = +28 |
| Promotion | 3 matches without demotion out of a new tier |
| Leaderboards | Global top 100, friends, country |
| Season end | Soft reset down 1½ tiers; a banner and frame for the highest tier reached; Crownbearers keep a title |
| Shown to others | Rank badge on profile, lobby, versus screen and results (look to be designed) |

Ranks drift upward by design (an average game rates about 6.0, so about +10 RP); the season reset evens it out.

**Matchmaking** uses a hidden skill number, not the visible rank. Start 1000; after each counted match skill += 20 × (rating − expected), where expected is 6.0 raised when you were stronger than your lobby and lowered when weaker. A party is matched on its strongest member. With few players online the range widens after 15 s, then bots fill, playing at the lobby's skill.

### Currencies and champions

Agreed 15 Nov. A new champion takes about 50 matches of normal play; about 4 are released a year (one a season).

| Part | Rule |
|---|---|
| Silver (earned) | Per match 100 × placing share (about 65 average); first win of the day doubles; 200 per level-up; 3 daily missions pay Silver and XP (missions can push teamwork, e.g. assist 2 captures). Averages about 90 a match. No daily cap beyond the practice-vs-bots limit |
| Starstones (bought) | Named for the star-born Crown. "Gold" is kept for in-match money only |
| New champion | 6,000 Silver in its release season, then 4,500 for good (about 50 matches), or 500 Starstones (about $5). Free to try in practice first |
| Free rotation | 2 paid champions free for everyone each week; owned ones show a "yours" mark, no refund |
| Skins | Starstones; some from Silver, levels and the free pass track |
| Silver sinks | Silver skins and nickname changes, so Silver keeps meaning something once every champion is owned |
| Season pass | Free and premium tracks (premium about $5) for the length of a season; pass XP from matches and missions; unclaimed rewards auto-claimed at season end. Prices set in stage 3 |

No loot boxes or random paid draws: everything at a shown price. Champions are sidegrades, never stronger, so selling them stays fair. Purchases need a saved account. Store refunds remove the Starstones (balance may go negative).

### Friends, party and voice

Agreed 15 Nov. Friends get into a match together in one tap, and talk from the home screen into battle.

| Part | Rule |
|---|---|
| Friends | As in "Accounts and profile", plus status (online, in lobby, in battle), one-tap Join on a friend's party with room, invite links that open straight into the party |
| Recent players | Humans from the last 20 matches, marked teammate or opponent, whether they liked you, an Add button |
| Party | Anyone invites; only the leader queues; leader leaves = next member leads; accepting another invite asks before leaving yours |
| Party voice | Opens on the home screen once 2+ are in a party (mic button there); carries through lobby, battle and results |
| Side voice | Random teammates join the side's channel in the lobby and through the battle; they drop after the results, the party stays |
| Voice with opponents | Proximity: opponents hear you, and you them, only while on each other's screen, fading with distance; at most the 4 loudest nearby opponents play at once (a 12-player fight stays readable) |
| Controls | Mic off on joining; modes Off, Push-to-talk, Open; your mic can be set to side-only; hear: everyone / side only / party only / nobody; speaking ring on chips; mutes are saved |
| Quick chat | Pings and preset lines (Attack here, Defend, Help, On my way, a few lore lines) for everyone, shipped with or before voice |

No free-text chat in battle at launch; friend text later. **Edge cases:** an invite during battle waits for the results; a party member dropped in queue is removed after 30 s and the queue goes on; mic permission refused = listen only; blocked players can't invite or join you and are kept off your side where possible; under 13 or no age check = quick chat only, never voice. **Cost note:** 12-way and proximity voice need a voice server (today's links are phone to phone); owner to find a free tier, otherwise side voice ships first and proximity follows.

### Seasons and live ops

Agreed 15 Nov. Every 3 months the Crown wakes on a new peak; the map layout stays, so what players learned carries over.

| Part | Rule |
|---|---|
| Each season | A new peak, 1 new champion, a new season pass, the rank reset, a loading-screen lore chapter ("the Crown wakes on…") |
| Launch Season | The Alps (neutral for Romans, Vikings and Cholas); the Himalaya saved for a season built around it |
| New peak | Same layout; new look, weather, music and one twist (e.g. avalanche paths, a sacred grove). A fully new layout once a year at most |
| Mid-season event | 2 weeks, a twist on the same map (night siege, double Sceptres, fog of war) |
| Season end | A "last climb" banner in the final week; a ceremony screen with highest tier and rewards; the season's #1 enters the Hall of Bearers and is named in the next season's loading screens as a past bearer |
| Weekly | Free champion rotation changes; occasional double-XP weekends |
| Old peaks | Leave ranked; return as event maps. Ranked has one map |

**Edge cases:** a match running at the switch finishes and counts to the old season; the switch is at a fixed UTC time, announced 7 days ahead, no downtime; a player away all season returns to the soft-reset rank with old pass rewards already claimed.

### Accounts and profile

Every player has an account that keeps progress and friends on any device (agreed 15 Nov), the way Clash, Unite and League do it: play first as a guest, then save the account.

| Area | Rule |
|---|---|
| First launch | Accept terms and privacy (analytics consent where the law asks), pick a nickname, play. No sign-in wall |
| Guest | A secret key on the device, as today. Warned in Settings that a guest is lost with the phone or the browser data |
| Save the account | Google, Apple, or an emailed one-time code. Apple must be offered once Rally is on the iOS App Store |
| When we ask | After the first win, at account level 3, before adding a 3rd friend, and always before any purchase |
| Kept on the server | Nickname and tag, avatar, banner and title, account level and XP, champions owned, currencies, skins, season pass, crowns, stats, last 20 matches, friends, blocks, settings (sound, controls, quality) |
| Nickname | 3–16 letters, filtered for abuse, shown with a tag (Arjun#4821) so names can repeat; one free change, then it costs currency |
| Friends | Add by tag, by code or by invite link; requests in and out; online, in lobby or in battle; invite to a party; recent players list; up to 100 |
| Safety | Report, block and mute any player; an age check before voice or free text chat; under 13 gets no voice and no free text |
| One session | Signing in on a new device takes over; a battle already running finishes first |
| Dropped connection | Rejoin your running battle within 60 s; a bot holds your seat meanwhile |
| New device | Sign in to continue. If the device has a guest with progress, the player picks which one to keep (both shown with their levels); accounts never merge |
| Sign out, switch | Only for a saved account; a guest is warned first |
| Lost access | Recover through a support form (proof: tag, purchases, devices) |
| Purchases | Tied to the account; restore purchases on a new device |
| Delete | In Settings: 30 days to change your mind, then everything is removed (store and privacy rules); a data export on request |
| Bans | Cheating or abuse can suspend or ban an account |
| Moving today's players | On the first launch of the new version, the progress kept on the phone is uploaded once into that player's account |
| Server down | A clear message; practice against bots still works |
