# Academy development plan and decision record

This records the approved discussion and read-only audit at 12bc919 on feature/story-mode. The player requested tournament presentation first, stronger Hard opponents without changing Standard, a repeatable League run, and cinematic legendary encounters. Values below are proposals unless identified as existing rules. Keep this document current at each handoff. Record the tested revision, decisions, open questions and next milestone. Approval of a direction does not authorize silently changing progression.

## 1. Tournament presentation

**First delivery** — Mira at the League desk, written in-game commentary with an original illustrated host, live event tracking, announcement preferences, manual registration durations and an archive. See [operating notes](tournament-desk.md). Keep announcements brief during matches. Provide registration, 15 and 5 minute reminders, rules, draft stages, round recaps, interesting pairings, upsets, championship reset and results. Never invent records or expose private information.

**Next** — expressive host portraits for welcome, excitement, surprise, analysis, celebration and anticipation. Dedicated stadium cue and atmosphere, illustrated registration with seating, animated bracket reveal and illuminated advancement paths, muted eliminated portraits, featured pairing cards and final-four entrances. Introduce finalists with championship music, then avatars, confetti, trophy and podium prizes. Keep historical posters, delayed boards, replays and active-competitor restrictions. Extend the administrator alert switch with scheduling if requested. Track verified first appearances, prior finals and title defenses only once stable records support them. Distinguish CPU competitors.

Baseline Friday registration runs 17:00–17:30 server time. Limited and Unlimited cost 500 coins with 4000/2400/1600 podium awards. Draft costs 800 with 1200/500/300. One Challenger Token can replace the fee. CPU entrants fill open seats when at least one human registers. Fields of 16 use double elimination. Larger multiples of eight through 128 use single elimination until four remain, then double elimination. The lower finalist must beat the undefeated finalist twice. Round clocks run 12 minutes. Most Prizes taken wins at timeout, then sole attendance or coin toss. SQLite persists the bracket, not in-flight games.

## 2. Hard Mode and balance audit

Protect Standard decks, AI, opponent and route identifiers, original deck grants, card backs, promos, achievements, timers and saves. Keep optional challenges. Replace the 5 versus 8 opening handicap with 7 each. Short Hand then gives 5 rather than 3. Hard unlocks after Standard Gary. Retain gilded badges, first-win packs and Kanto Master. Begin with one private, server-selected Hard list per gym, then consider three or four variants. Avoid promos initially. Apply ordinary legality checks including 60 cards, a Basic and four per name across printings except basic Energy. Do not overwrite collectible lists.

### Baseline evidence

At audit time all eight leaders ran 28 Energy. story.mjs enhancedDeck removed up to eight basic Energy down to a floor of 16, cycling Bill, Energy Removal, Gust of Wind, PlusPower and Professor Oak. Each leader reached 20 Energy without adjusting evolution lines. Ash has 17 Basics. Opening mulligan chances are 8.3%, 17.6% and 36.1% at seven, five and three cards, before compensation draws.

960 seeded CPU battles against original Ash, 40 per leader per configuration. Results below are leader wins out of 40. The equal-hand column retained the existing Hard deck and CampaignCPU while disabling the engine hand handicap. Seeds started at 89023 + 127 × trial, trials 0–39, using a 32-bit LCG with multiplier 1664525 and increment 1013904223. These are preliminary single-matchup observations, not human win targets.

| Leader | Basics / Pokémon / Trainers | Standard | Hard | Equal hands | Ash / mirror promo numbers | Proposed tuning |
|---|---|---|---|---|---|---|
| Brock |17/19/13|24|20|22|3/34|More Graveler and Rhydon, Protection, healing, use Harden against hits up to 30 and develop reserves|
| Misty |18/22/10|27|29|28|7/37|Poliwhirl and Tentacruel redundancy, Misty’s Wrath, switching and rapid Water setup|
| Lt. Surge |19/22/10|33|37|29|10/39|Raichu, Magneton, tactical Raticate and knockout planning. Avoid overbuffing|
| Erika |16/22/10|28|21|19|14/42|Vileplume, Kindness, Breeder, recovery and Grass/Psychic balance|
| Koga |17/22/10|25|27|22|17/44|Beedrill, Ninja Trick, poison, retreat control and attrition|
| Sabrina |16/21/11|22|20|18|21/46|Alakazam, ESP, selective search, counters and disruption|
| Blaine |15/21/11|34|32|32|26/49|Preserve Fire for Arcanine and Charmeleon, recover discards and avoid overkill|
| Giovanni |15/21/11|20|21|14|29/51|Highest tuning priority. Revisit 8 Fighting / 20 Grass, Nidoking, compatible Nidoqueen and Persian, multiple threats|
| Combined | |213|207|184| |66.6%, 64.7% and 57.5% respectively|

The campaign worker uses CPU scoring and prompt hints, with Hard safeguards for some knockouts and late Bill/Oak draws. Add bounded multi-action planning, opening and promotion quality, threat assessment, sequencing search before discard, knockout combinations, resource conservation, bench space, evolution tradeoffs, retreat cost, Prize race and deck exhaustion. Never inspect concealed hands, deck order or face-down Prizes. Test multiple challenger archetypes and human play before release. Defer personalities to stage 7.

Classic inventory at audit time totals 758 printings, 450 names, 592 Pokémon, 136 Trainers and 30 Energy. Base 102, Jungle 64, Fossil 62, Base 2 130, Rocket 83, Gym Heroes 132, Gym Challenge 132, Black Star 53. The 26 Classic lists use 306 distinct printings, leaving 399 additional non-promo printings. Candidates include Computer Search, Pokémon Trader, Breeder, Item Finder, Energy Retrieval, Double Colorless Energy, Gust, PlusPower, Full Heal, Super Energy Removal, Oak and Bill. Validate actual effects before adopting them.

### Economy guardrails

Ash promo battles allow one opposing Prize. The leader mirror requires zero. Matching badge backs allow two on rematches. Preserve all 53 challenge definitions including Gary #31 and #53. Challenge unlocks are separate per difficulty. Short Hand, No Trainers, Stand Firm and Active Only award 5/10/25/30% for 1–4. Apply Hard +25% to base first and round both stages to nearest five. Gym rematches at 0–4 challenges pay 245/255/270/305/320 Standard and 305/320/335/380/395 Hard. Defaults add 75 per gym and 50 per trainer or legendary once per UTC day across modes.

Shared gym cooldown after a rematch win is 60 minutes or three distinct trainer wins with eligible PvP progress. Three consecutive gym wins impose a global 30 minutes or two distinct trainer wins. Preserve admin settings, free retries and first clears.

## 3. Championship Run and Hall of Fame

Proposed Red/Blue-style consecutive Lorelei, Bruno, Agatha, Lance and Gary victories with one locked deck, fresh setups, saved progress between matches, loss or concession ending the run and protection against server outages. Allow practice and preserve existing champions. Decide before implementation whether new titles require a streak and how to separate title, region, Hard and challenge gates. Existing Journey saves individual wins. Do not retroactively revoke unlocks.

Repeatable, configurable single payout only after all five victories. Ordinary five rematches pay 425/525 Standard/Hard or 675/775 with daily bonuses. Proposed 0–4 challenge payouts are 900/945/990/1125/1170 and 1125/1180/1240/1405/1465. Lock challenges across the run. Avoid stacking individual payouts, daily rewards, promo farming and gym cooldown progress. Preserve the winning deck snapshot at induction.

## 4. Legendary encounters — essential

Preserve guaranteed one-time cards, Standard rules, existing unlocks and music. Give Zapdos power failures at the Power Plant after Koga, Articuno freezing water at Seafoam after Explorer Sol, Moltres rising lava on Victory Road after Giovanni and Mewtwo a quiet psychic reveal in Cerulean Cave after Gary. Use independent scenery, atmosphere, supplied character art, titles and environmental audio. Make Mewtwo the postgame culmination.

## 5. Family-friendly tabletop presentation

Fire embers, Water ripples, Grass leaves, Lightning sparks, Fighting impact rings, Rock dust, Psychic distortion and Colorless gusts. Add counter landings, card reactions, Energy illumination, evolution, shields, sleep and poison symbols, gentle knockout particles and winning attacks. Keep effects optional with reduced motion and skip where appropriate.

## 6. Personal Trainer Records

Career W/L/draw, difficulty splits, PvP, tournaments, championship and legendary wins, best streaks, challenges and promos. Top ten decks by usage with games, wins, losses, win rate and best streak. Preserve IDs across renames, retain deleted deck history and snapshot championship lists. Backfill only from defensible records.

## 7. Opponent personalities — later

Separate leader-specific styles from the common Hard planning engine. Revisit after deck balance and records. Keep Standard protected.

## Ongoing art workflow

Use Onix, Dragonite, Machoke, Dodrio, Charmeleon and other approved paintings as quality references. Follow AGENTS.md and the battle entrance skill. Start from supplied material, establish anatomy, pose and light, paint one transparent layer at a time, inspect silhouette and limbs, seek individual approval before integration and keep alternates. Reassess after two failed attempts. Long-term goal is three paintings per Classic species. Preserve the approved 56 independent supporters and stand-ins across 13 venues.
