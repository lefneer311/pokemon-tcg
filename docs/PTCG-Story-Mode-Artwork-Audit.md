# Story-mode artwork requirements audit

**Repository:** lefneer311/pokemon-tcg · **Branch:** feature/story-mode  
**Audited commit:** [0b13f6607c904909470fde4ec0633cad29f95d04](https://github.com/lefneer311/pokemon-tcg/commit/0b13f6607c904909470fde4ec0633cad29f95d04) · 2026-12-30  
**Scope:** Read-only GitHub inspection of the complete 520-entry non-truncated recursive tree, story definitions, asset loaders, presentation code, relevant CSS, deck index and 26 classic deck definitions, README, deployment configuration, tournament and accessory systems, and relevant test code. No repository writes, asset generation or runtime tests were performed. The actual TrueNAS mount was not accessible, so no mounted asset is classified as definitely absent.

## Executive findings

- 68 core story-mode override slots: 35 portraits, 26 classic deck product images and seven booster pack images. All have existing fallback presentation. Four additional legendary portrait slots are supported by the same lookup; their fallback has a missing import defect. Nine additional exact-name CPU opponent portrait slots are relevant to Arcade/Cup, five of which can reuse campaign art; tournaments' SVG result posters do not use these overrides.
- No tracked files exist under public/img except sources.json. Cards and brand images are intentionally gitignored; vendor assets, documentation screenshots, app icons, fonts and audio are present. The runtime /assets mount is external; compare this queue with GET /api/card-art from the deployed instance before commissioning art.
- The game already has a strong procedural visual language: configurable avatars, badges, cards, map, accessories and animated battle introduction. These are designed fallbacks, not necessarily defects or missing files.
- Do not recreate official packaging, existing game imagery or recognizable existing character designs. For canonical names/sets, prefer authorized reference assets the project has rights to use; the prompts below are for visually distinct original role/element interpretations, not reproductions. Existing labels and filenames identify code slots, not an instruction to reproduce protected artwork. The source NOTICE makes clear that the code's MIT license does not cover third-party card/brand imagery.
- Priority P0 = fix integration before expanding; P1 = first playthrough high-value overrides, P2 = remaining core and ancillary supported overrides, P3 = new art requiring renderer work, P4 = retain procedural UI / later scope. Proposed production dimensions are recommendations; code imposes CSS display sizes, not source-pixel dimensions.

## Current drop-in asset contract

Default host folder: `/mnt/vApps/ptcg-academy/assets`; mounted read-only at `/assets` by compose.yaml lines 13–17, UID/GID 568. Override with CARD_ASSETS. Only direct child folders trainers, decks, packs, base1–base5, basep, gym1, gym2 are scanned. Portrait/product filenames match alphanumeric and hyphen basename, one .png/.jpeg/.jpg/.webp per key. No SVG, _hires variants or arbitrary nested subfolders for these story assets. The server builds keys on startup and exposes GET /api/card-art, client loads once at startup. Restart server and reload client after any changes. Use one extension for each slot; duplicate extensions create ambiguous last-enumerated wins. Use PNG (alpha) or lossless WebP; target 768×768 portraits, 768×1024 products, with master images retained outside the runtime mount. CSS portraits are 40px list, 84px encounter, up to 340px circular VS; retail 108×144 with object-fit contain. Confirm readability at all three portrait sizes. No literal filenames are expected inside the Git repo for mount files.

Sources: [README mount contract](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/README.md#L75-L92), [server index](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/server.js#L261-L299), [client mapping](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/cards.js#L85-L99), [portrait & products](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/story-art.js#L1-L43), [CSS](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/style.css#L1583-L1597), [VS CSS](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/style.css#L1920-L1942).

## P1/P2 — 35 campaign portraits

All current status: generated headshot fallback, external override availability unknown. Specs: PNG/WebP 768×768 square (1024×1024 master recommended), center facial features within middle 70%, no hard-coded ring; current UI clips VS to a circle. Prompt template for every row: “Original illustrated collectible-card academy NPC, 1:1 head-and-shoulders composition, centered face with generous circular crop safety, clean expressive linework, gentle painterly shading, distinct color palette, simple transparent or restrained background, no words or logos; [row-specific cue].” For named canonical-character slots, use authorized existing art or a new role-based character with a visually distinct face, costume and silhouette rather than imitating the canonical design.

Source: [route definitions](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/kanto.js#L12-L48); [lookup](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/story-art.js#L1-L15); [preset avatar fallback](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/avatar.js#L1-L95); [Journey UI](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/story.js#L419-L469); [VS UI](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/ui.js#L2506-L2536).

| Order | Priority | Encounter / location | Expected mounted path | Original prompt cue |
|---:|---|---|---|---|
| 1 | P1 | Bug Catcher Sam — Viridian Forest | trainers/bug-catcher-sam.png | enthusiastic young woodland insect hobbyist, field vest, net and specimen notebook |
| 2 | P1 | Lass Ivy — Viridian Forest exit | trainers/lass-ivy.png | cheerful young camper, a warm jacket and trail accessories |
| 3 | P1 | Brock — Pewter City | trainers/brock.png | stoic rock specialist, earth-tone outdoor athletic outfit |
| 4 | P1 | Youngster Ben — Route 3 | trainers/youngster-ben.png | energetic young roadside birdwatcher, binocular strap |
| 5 | P1 | Fossil Hunter Cal — Mt. Moon | trainers/fossil-hunter-cal.png | rugged amateur paleontologist, headlamp and field tools |
| 6 | P1 | Gambler Lou — Route 4 | trainers/gambler-lou.png | playful bridge-side card strategist, patterned waistcoat |
| 7 | P1 | Misty — Cerulean City | trainers/misty.png | confident aquatic sport coach, teal athletic outfit |
| 8 | P2 | Picnicker June — Route 6 | trainers/picnicker-june.png | sunny picnic enthusiast, floral outdoor accessories |
| 9 | P2 | Sailor Gus — S.S. Anne | trainers/sailor-gus.png | friendly seafarer, navy workwear and nautical neckerchief |
| 10 | P1 | Lt. Surge — Vermilion City | trainers/lt-surge.png | disciplined electrical specialist, high-visibility technical jacket |
| 11 | P2 | Hiker Finn — Rock Tunnel | trainers/hiker-finn.png | weathered mountain hiker, climbing gear and wool cap |
| 12 | P2 | Channeler Eve — Lavender Town | trainers/channeler-eve.png | mysterious spiritual guide, midnight-blue cloak, lantern motif |
| 13 | P2 | Rocker Ray — Route 8 | trainers/rocker-ray.png | expressive young musician, stage jacket, lightning-inspired accessories |
| 14 | P1 | Erika — Celadon City | trainers/erika.png | composed botanical gardener, elegant green garden attire |
| 15 | P2 | Biker Rex — Cycling Road | trainers/biker-rex.png | gritty cycling enthusiast, protective jacket and goggles |
| 16 | P2 | Ranger May — Safari Zone | trainers/ranger-may.png | alert wildlife ranger, khaki field uniform |
| 17 | P1 | Koga — Fuchsia City | trainers/koga.png | quiet poison-strategy expert, purple protective training gear |
| 18 | P2 | Beauty Kim — Route 15 | trainers/beauty-kim.png | stylish coastal traveler, coral and seafoam summer outfit |
| 19 | P2 | Fisher Ned — Route 12 | trainers/fisher-ned.png | patient angler, waterproof hat and weathered vest |
| 20 | P2 | Rocket Grunt — Silph Co. | trainers/rocket-grunt.png | anonymous mischievous rival recruit, charcoal uniform, original insignia |
| 21 | P1 | Sabrina — Saffron City | trainers/sabrina.png | reserved clairvoyant strategist, lilac formal clothing and geometric jewelry |
| 22 | P2 | Swimmer Jan — Route 19 | trainers/swimmer-jan.png | competitive open-water swimmer, swim cap and warm-up jacket |
| 23 | P2 | Explorer Sol — Seafoam Islands | trainers/explorer-sol.png | adventurous ice-cave explorer, insulated hood and climbing goggles |
| 24 | P2 | Swimmer Kai — Route 21 | trainers/swimmer-kai.png | cheerful channel swimmer, swim cap and blue sports jacket |
| 25 | P2 | Scientist Ada — Cinnabar Lab | trainers/scientist-ada.png | curious fossil-lab researcher, safety glasses and lab jacket |
| 26 | P1 | Blaine — Cinnabar Island | trainers/blaine.png | eccentric volcanic researcher and fire specialist, ember-colored technical attire |
| 27 | P2 | Ace Trainer Lee — Route 22 | trainers/ace-trainer-lee.png | focused tournament ace, sporty cobalt jacket and medal pin |
| 28 | P2 | Tamer Vic — Viridian Gym entrance | trainers/tamer-vic.png | animal-handler archetype, utility outfit, gold accents |
| 29 | P1 | Giovanni — Viridian City | trainers/giovanni.png | commanding strategic rival boss, formal dark suit and earth-tone accents |
| 30 | P2 | Black Belt Jin — Victory Road | trainers/black-belt-jin.png | disciplined martial artist, original cream and black training uniform |
| 31 | P1 | Lorelei — Elite Four I | trainers/lorelei.png | elegant ice specialist, cool ivory and blue formal attire |
| 32 | P1 | Bruno — Elite Four II | trainers/bruno.png | powerful martial-arts specialist, sleeveless training outfit |
| 33 | P1 | Agatha — Elite Four III | trainers/agatha.png | elderly ghost-story scholar, violet shawl and antique lantern motif |
| 34 | P1 | Lance — Elite Four IV | trainers/lance.png | confident dragon-themed strategist, ember and navy travel cloak |
| 35 | P1 | Champion Gary — Indigo Plateau | trainers/champion-gary.png | charismatic young champion, polished gold-accented tournament jacket |

## P1/P2 — 26 classic deck images

Status: locally generated SVG landscape cover in CSS 3D case; mount takes precedence, unknown deployed availability. Specs: transparent PNG or WebP 768×1024 (3:4), consistent product view, no excessive whitespace. The mounted image is a complete product silhouette, not just a flat cover that receives the CSS case. Use neutral original packaging and keep approved names separate from image generation. Prompt template: “Original collectible-card product art, tall 3:4 isolated front or slight three-quarter product view on transparent background, bold legible silhouette at 108×144, consistent studio lighting, leave typography to approved overlay, no official logos, existing package composition, or character likenesses; [row-specific cue].”

Source: [classic deck index](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/index.json), [deckBox](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/story-art.js#L21-L28), [deck chooser](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/ui.js#L2627-L2638), [shop and gallery](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/story.js#L637-L687), individual deck metadata linked below.

| Priority | Deck / type(s) | Expected mounted path | Original prompt cue | Source |
|---|---|---|---|---|
| P1 | Ash (Lightning, Fire, Water, Grass) | decks/ash.png | four elemental trails meeting at a sunrise horizon | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/ash/cards.json) |
| P2 | Brock (Fighting) | decks/brock.png | ochre stone formations and layered strata | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/brock/cards.json) |
| P2 | Misty (Water) | decks/misty.png | clear river pools and blue waves | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/misty/cards.json) |
| P1 | Brushfire (Fire, Grass) | decks/brushfire.png | orange wildfire and green forest contrast | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/brushfire/cards.json) |
| P1 | Overgrowth (Grass, Water) | decks/overgrowth.png | lush vines and water droplets | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/overgrowth/cards.json) |
| P1 | Zap! (Lightning, Psychic) | decks/zap.png | violet and yellow electric arcs | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/zap/cards.json) |
| P1 | Blackout (Fighting, Water) | decks/blackout.png | snowy basalt and turbulent water | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/blackout/cards.json) |
| P2 | Water Blast (Water, Fighting) | decks/water-blast.png | surging deep-blue waves and rugged shoreline | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/water-blast/cards.json) |
| P2 | Power Reserve (Grass, Psychic) | decks/power-reserve.png | emerald growth and mysterious purple rays | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/power-reserve/cards.json) |
| P2 | LockDown (Water, Fire) | decks/lockdown.png | glacial water and firelight opposing each other | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/lockdown/cards.json) |
| P2 | BodyGuard (Grass, Fighting) | decks/bodyguard.png | forest canopy and sandstone shield motif | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/bodyguard/cards.json) |
| P2 | Grass Chopper (Grass, Fighting) | decks/grass-chopper.png | fresh green blades and rugged terrain | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/grass-chopper/cards.json) |
| P2 | Hot Water (Water, Fire) | decks/hot-water.png | steam, blue waves and warm red glow | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/hot-water/cards.json) |
| P2 | Lightning Bug (Grass, Lightning) | decks/lightning-bug.png | bright insects suggested through geometric lightning and leaves | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/lightning-bug/cards.json) |
| P2 | Psych Out (Water, Psychic) | decks/psych-out.png | psychic rings over moonlit water | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/psych-out/cards.json) |
| P2 | Thunderstorm (Lightning, Water) | decks/thunderstorm.png | rain clouds with electric branches over waves | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/thunderstorm/cards.json) |
| P2 | Devastation (Grass, Water) | decks/devastation.png | dark forest with turbulent waves, magenta highlights | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/devastation/cards.json) |
| P2 | Trouble (Psychic, Grass) | decks/trouble.png | violet shadows and twisting green vines | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/trouble/cards.json) |
| P1 | Brock's Rock (Fighting) | decks/gym-brock.png | rock formations under a warm golden sunrise | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/gym-brock/cards.json) |
| P1 | Misty's Water (Water) | decks/gym-misty.png | clear aquatic garden with teal ripples | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/gym-misty/cards.json) |
| P1 | Lt. Surge's Lightning (Lightning) | decks/lt-surge.png | high-voltage electric grid in gold and blue | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/lt-surge/cards.json) |
| P1 | Erika's Garden (Grass) | decks/erika.png | a peaceful emerald botanical conservatory | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/erika/cards.json) |
| P1 | Sabrina's Psychic (Psychic) | decks/sabrina.png | concentric violet psychic geometry, soft astral light | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/sabrina/cards.json) |
| P1 | Koga's Poison (Grass) | decks/koga.png | night forest, lavender mist and thorn silhouettes | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/koga/cards.json) |
| P1 | Blaine's Fire (Fire) | decks/blaine.png | volcanic caldera, red-orange light and dark stone | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/blaine/cards.json) |
| P1 | Giovanni's Earth (Grass, Fighting) | decks/giovanni.png | earthy canyon, moss and deep ochre strata | [deck JSON](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/data/decks/giovanni/cards.json) |

## P1/P2 — seven booster product images

Status: CSS foil plus OpenMoji symbol fallback. Same 768×1024 transparent output envelope; depict a slim sealed foil wrapper with crimped ends instead of a rigid box. Use original illustrative motifs and approved separate set label. Prompt template: “Original collectible-card product art, tall 3:4 isolated front or slight three-quarter product view on transparent background, bold legible silhouette at 108×144, consistent studio lighting, leave typography to approved overlay, no official logos, existing package composition, or character likenesses; Slim sealed foil booster wrapper, crimped top and bottom; [row cue].”

| Priority | Set | Expected mounted path | Original prompt cue |
|---|---|---|---|
| P1 | Base Set | packs/base1.png | start-of-journey sunrise, four-color elemental energy motif |
| P2 | Jungle | packs/base2.png | lush tropical foliage, warm dappled light |
| P2 | Fossil | packs/base3.png | ancient fossil impressions, sandstone, amber and deep ocean |
| P2 | Base Set 2 | packs/base4.png | faceted gemstone and energetic multicolor ribbons |
| P2 | Team Rocket | packs/base5.png | dramatic midnight violet, black and crimson geometric intrigue |
| P2 | Gym Heroes | packs/gym1.png | bright bronze and blue competition medal motif |
| P2 | Gym Challenge | packs/gym2.png | deep indigo and gold championship trophy motif |

Source: [stock and set unlocks](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/kanto.js#L55-L84), [product renderer](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/story-art.js#L30-L43), [shop](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/story.js#L749-L774).

## Additional supported portraits and global deck covers

| Priority | Asset | Expected mounted path | Status / prompt direction |
|---|---|---|---|
| P0/P2 | Zapdos | trainers/zapdos.png | Authorized existing art or an original storm-creature emblem, yellow lightning and cloud motif; square |
| P0/P2 | Articuno | trainers/articuno.png | Authorized existing art or an original crystalline winter emblem, pale blue snow motif; square |
| P0/P2 | Moltres | trainers/moltres.png | Authorized existing art or an original fire-creature emblem, orange flame motif; square |
| P0/P2 | Mewtwo | trainers/mewtwo.png | Authorized existing art or an original abstract psychic energy emblem, violet aura; square |
| P2 | Gary | trainers/gary.png | Reuse authorized or original champion portrait from champion-gary (separate filename) |
| P2 | Red | trainers/red.png | Original reserved red-accented tournament contender |
| P2 | Blue | trainers/blue.png | Original confident blue-accented tournament contender |
| P2 | Jeff | trainers/jeff.png | Original exploratory card strategist |
| P2 | Lass | trainers/lass.png | Original youthful tournament participant, pink accent |
| P2 | Ivy | trainers/ivy.png | Reuse Lass Ivy |
| P2 | Sam | trainers/sam.png | Reuse Bug Catcher Sam |
| P2 | Rex | trainers/rex.png | Reuse Biker Rex |
| P2 | Ada | trainers/ada.png | Reuse Scientist Ada |
| P4 | 83 modern decks (Arcade) | decks/<modern key>.png | Optional outside campaign; all key names defined in deck index, same product specification |

Four legendary encounters are defined in [exchanges.js](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/exchanges.js#L44-L54); their existing side panels display card images and the VS name invokes portrait(). Tournament CPUs are listed in [tournaments.js](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/tournaments.js#L1-L15); [matchmaking intro](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/matchmaking.mjs#L114-L129) and [Arcade battle](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/ui.js#L2540-L2555) use separate labels. Cup archival posters use vectorPortrait instead, so mounting images does not change their portraits.

## P0 — integration defects and guardrails

1. [story-art.js lines 1–15](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/story-art.js#L1-L15): portrait() references CARDS for legendary fallback, but imports only storyImages and DECKS from cards.js. With no mounted legendary image it can throw ReferenceError during the VS sequence. Static finding, not runtime-tested. Fix import and add regression tests for all four legendary names before relying on fallbacks. Do not generate images merely to mask a code error.
2. The current exact-name normalization removes periods and replaces spaces; Champion Gary and Gary are distinct keys. Aliases in avatar presets are not aliases in storyImages. Use the same image under both filenames or add explicit alias resolution later.
3. The original fallback for deckBox(undefined, cover, title) uses no mounted per-accessory ID. A folder of named accessory PNGs would not automatically populate gallery or equipped playmat. Add stable IDs and asset schema first. Likewise, current deck editor uses coverImage rather than deckBox for its 16 gallery choices.
4. Server indexes once, and client reads once, with no content validation beyond extension. Establish unique names, verified MIME/dimensions, size caps and source provenance. Use a read-only mount and do not expose source masters through the web server.
5. Existing tests cover route and generated markup, not all mounted variants or legendary no-mount cases. Validate light/dark mode and small viewport visuals, circular crop and 2.8-second VS, exact asset keys and fallback/no-mount behavior.

## P3/P4 — artwork that needs renderer support or is already complete

Proposed paths below are logical future relative paths, **not currently scanned**. Avoid generating many files before deciding on architecture.

| Category / quantity | Current presentation | Proposed path/spec | Original prompt direction / action | Priority / source |
|---|---|---|---|---|
| Professor & Pallet Town onboarding | 4 intro pages: Ash deck, Sam portrait, featured card fan, badges; professor is text only | scenes/pallet-lab.webp 1600×900; trainers/professor.png 768² | Welcoming card academy mentor in sunlit card-research lab, original architecture, no famous likeness. Add separate scene background hook. | P3 [story intro](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/story.js#L184-L217) |
| Regional atlas | One 800×600 SVG with 35 campaign pin positions and 8 side pins; 3 OpenMoji landmarks | maps/kanto-terrain.webp 1600×1200 or 2400×1800 | Original illustrated atlas terrain aligned to existing coordinate grid, no baked text or controls; preserve pin/label layers. | P3 [map](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/kanto-map.js#L5-L115) |
| Encounter backgrounds | 35 text/card/portrait panels; no scene background field; optional four trades & four expeditions | scenes/<location-slug>.webp, 1600×900/1920×1080 | Scenic card duel venues inspired by location descriptions, original spaces, quiet lower-third for readable UI. Begin with forest clearing, rocky arena, coastal pool, urban venue, volcanic hall, championship hall; expand only after reusable background mapping exists. | P3 [journey](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/story.js#L443-L469) |
| Side-trade NPCs (4) | Text, requested and offered card faces; no portraits | trainers/collector-reed.png, swimmer-tess.png, bird-keeper-finn.png, engineer-max.png | Original collector with binder; swimmer in warm-up jacket; dockside bird watcher; lab electrical engineer. Add portrait() to tradePanel first. | P3 [trades](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/exchanges.js#L37-L42) [panel](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/story.js#L569-L590) |
| 8 gym badges | Inline vector insignia, hard-mode gilded status via UI | badges/<badge>.png, 512² alpha | Original enamel medallion system: rock, water, electricity, petals, heart, psychic, fire, earth motifs; maintain unique silhouettes, use authorized badge art if matching existing brand. | P4 [badges](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/story-art.js#L45-L56) |
| 27 non-gym reward boxes | Procedural theme cover; stable skin IDs | accessories/boxes/<skin-id>.png, 768×1024 | Companion collectible product design keyed to each route trainer's original visual motif. | P3 [skins](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/league.js#L15-L55) |
| 16 selectable cover designs | Procedural 240×324 SVG, stable cover IDs | covers/<cover-id>.webp, 720×972 | Original landscape graphic; retain current theme colors, no fixed deck text for editable names. | P4 [covers](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/deck-covers.js#L1-L26) [editor](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/story.js#L923-L939) |
| 77 coin designs | 35 route (8 leader, 27 nonleader), 40 premium Atelier, 2 legacy; plus generic battle coin | accessories/coins/<skin-id>.png, 512² alpha | Consistent top-down metallic enamel coin face, bold motifs readable at thumbnail scale; keep CSS flip effect. | P4 [league](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/league.js#L9-L64) [atelier](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/atelier.js#L1-L74) |
| 50 collectible card backs | 8 gym, 40 Atelier, 2 legacy; default card-back.jpg separately | accessories/backs/<skin-id>.webp, 714×1000 (5:7 approx.) | Original symmetrical collectible-card back, corner borders, no text or trademarks, contrast and orientation consistent. | P4 [league](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/league.js#L132-L143) |
| Battle table/VS effects | CSS backgrounds, animated bolt, layered cards, equipment and user avatar; no external mat/VS hook | scenes/versus.webp, mats/<theme>.webp, 1920×1080 | Optional restrained original arena texture; clean center columns, preserve contrast; do not bake UI/bolt/text. | P4 [VS CSS](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/style.css#L1920-L1942) [equipment](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/playmat.js) |
| Custom player portraits | Ten indexed fields rendered in SVG; saved as indices | No individual files needed | Keep procedural customization; if upgrading, commission modular layered art, not fixed portraits. | P4 [avatar](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/avatar.js) |
| Tournament posters | SVG standings, dynamic names, scores, real pairings, 3 modes | No fixed poster; optional asset-to-vector integration | Preserve editable/dynamic poster layout; use approved original icon motifs and embed reusable portraits only if server-safe. | P4 [cup](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/cup-art.js) |
| 18 chat stickers | 3 original procedural shapes × 6 expressions | stickers/<stable-id>.png, 256² alpha | Simple original emotive shapes, no baked text (localized separately). Keep current system unless necessary. | P4 [stickers](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/stickers.js#L1-L52) |
| Johto | Listed as coming soon | TBD | Do not commission until route and supported content are implemented. | P4 [Journey](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/story.js#L431-L436) |

The gallery currently has 180 collectible entries (26 preconstructed boxes + 27 nonleader boxes + 77 coins + 50 backs). Not 180 missing images; all have renderers. The 16 customizable covers are separate.

## Existing card artwork: preserve, inventory separately

The collection covers seven sets totaling 705 expansion printings plus 53 Black Star promos, i.e. 758 printing slots, distinct from the 68 product/portrait override slots. Many printings use text-first SVG faces, while some older deck cards reference existing image paths. Existing card art and brand assets are not committed; mounted images can supersede supported printings. Do not recreate historical card faces, text or artwork, or generate substitutes purporting to be authentic cards. Validate your authorized image library against the numbered keys; the existing text faces are an intentional fallback. See [README](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/README.md#L412-L421), [classic face](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/classic.js#L94-L143), [promo renderer](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/public/promos.js#L59-L81), [.gitignore](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/.gitignore), [NOTICE](https://github.com/lefneer311/pokemon-tcg/blob/0b13f6607c904909470fde4ec0633cad29f95d04/NOTICE).

## Production sequencing / acceptance

1. P0: compare deployed /api/card-art key list to this inventory and fix fallback issues; establish source-rights register.
2. First art batch: Ash box, Base Set pack, Sam, Ivy, early opponents, first gym, plus at least one later gym and champion; review side-by-side art direction and thumbnail readability.
3. Complete 35 route portraits + 26 products + 7 packs; draw from original design system and reuse approved material for aliases.
4. Consider 4 legendary alternatives and 9 additional exact-name CPU slots; keep tournament posters separate.
5. Build renderer/schema changes for atlas, environments, trades, intro, and accessory assets before commissioning. Prefer existing procedural artwork where useful.

Release checks: exact basename/status in API; content-type and alpha; render with and without mounts; inspect Journey list, encounter header, onboarding, VS, Shop, Collection, Decks, accessory gallery and playmat; check no clipping at mobile size, no white matte, accurate names/IDs and fallback when files absent. Store source prompts, creation dates, creator, rights/license, original reference and hash separately from runtime assets.

## Evidence limitations

This was static inspection via GitHub integration at the immutable commit. No live TrueNAS filesystem, mounted image listing, visual browser runtime or tests were available/used. All proposed dimensions and prompt directions are analyst recommendations, not hard code requirements. Most current artwork slots are optional refinements, not missing-image errors. No files were written to GitHub and no artwork was generated.

