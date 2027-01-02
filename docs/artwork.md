# Mounted artwork

Use the existing read-only `/assets` mount. The usual TrueNAS host path is
`/mnt/vApps/ptcg-academy/assets`. All images are optional. The
[filename catalog](artwork.csv) lists the available slots. Its paths use PNG
as an example. JPG, JPEG and WebP work too. Keep one image per slot. Put
files directly inside the folder, without nested subdirectories.

| Folder | Example filename | Where it appears | Suggested canvas |
| --- | --- | --- | --- |
| scenes | versus.webp | Battle introduction, center cropped on narrow screens | 16∶9 |
| badges | boulder.webp | Journey and reward icons | 256 × 256 transparent |
| stickers | hello.webp | Multiplayer chat | 224 × 224 transparent |
| maps | kanto-terrain.webp | Terrain beneath the interactive routes and pins | 800 × 600 grid |
| trainers | champion-gary.png | Journey, VS and CPU tournament portraits | 512 × 512 |
| routes | viridian-forest.png | Journey encounters and story playmat | 1920 × 1080 |
| buildings | laboratory.png | Professor’s introduction | 1280 × 720 |
| buildings | cinnabar-lab.png | Cinnabar Lab encounter and playmat | 1920 × 1080 |
| gyms | brock.png | Brock’s encounter and playmat | 1920 × 1080 |
| decks | gym-brock.png | Preconstructed deck box | 480 × 648 |
| decks | bug-catcher-sam-box.png | Trainer reward box, also used by Sam | 480 × 648 |
| packs | base1.png | Shop booster pack | 480 × 840 |
| coins | boulder-coin.png | Brock’s coin, reward and equipped coin | 512 × 512 |
| sleeves | boulder.png | Boulder card back | 500 × 700 |

Keep faces and background focal points near the center. Portraits and coins can
be cropped to circles. Use transparent corners on coins. Environments use a
contrast overlay on the playmat. `coins/default.png` and `sleeves/default.png`
replace the standard designs. Custom files change the appearance of existing
items and retain their ownership and reward rules.

## Lookup order

- Exact trainer names win. Gary and Champion Gary share either
  `trainers/gary.png` or `trainers/champion-gary.png` when only one exists.
  Short tournament names can use the corresponding story portrait. For
  example, Sam uses Bug Catcher Sam. Legendary encounters use bundled elemental portraits
  unless a mounted trainer portrait overrides them.
- Gym backgrounds can use leader, location or badge in that order, such as
  `gyms/brock.png`, `gyms/pewter-city.png` or `gyms/boulder.png`. Otherwise
  buildings take precedence over routes with the same location name.
  Viridian Forest exit can reuse the forest. The lab introduction also accepts
  `buildings/professor-oak-lab.png`.
- Tournament posters embed mounted CPU images and use each human’s avatar at
  registration. Keep portraits compact because the database saves copies in
  new results. Archived posters retain the art they had when saved. Adding
  a portrait later won't change older results.

## Updating files

Reload the game or admin page after copying artwork. Index requests trigger
a fresh scan, and the server also checks every minute. Open `/api/card-art`
to verify that the expected paths are indexed. If a file is missing, check
the filename and confirm that the app can read the file and traverse its
parent directories. Use lowercase letters, digits and hyphens in filenames.
Rename or remove obsolete copies with a different extension.

Developers can regenerate the catalog with `node scripts/artwork-catalog.mjs`
and check mounted artwork behavior with `node tests/artwork.mjs`.

## Sunlit Analog Adventure review

See the [VS screen](artwork/versus-review.jpg) with a sample mounted Ranger May
portrait and the [badge and sticker proof sheet](artwork/collection-review.jpg).
The [four additional venues](artwork/venues.jpg) and pavilion each have a 20% chance per human vs human introduction. Each client draws independently and repeats are possible. The enamel pins adapt the supplied badge reference. The scenes, pins and fox, owl and otter stickers are AI-generated
illustrations exported as WebP in `public/art`. All 414 ship with the app.

See the [seven foil packs, tournament portraits and accessory designs](artwork/boosters.jpg), [welcome screen](artwork/welcome.jpg) and [Journey markers](artwork/gym-map.jpg). Mounted pack images replace the complete wrapper including its title. The introductory scenes use `scenes/pallet-town`, `scenes/lab-interior` and `trainers/professor`. All new illustrations are AI-generated.

The 40 premium Atelier pairs use AI-generated enamel coins and illustrated card backs. See [Spire through Rainfall](artwork/atelier-1.jpg) and [Caldera through Hare](artwork/atelier-2.jpg). Mounted files such as `coins/mint-spire.png` and `sleeves/print-spire.png` take priority independently.
The [27 trainer coins](artwork/trainer-coins.jpg) use AI-generated enamel designs. Each trainer and their matching shop reward share a coin image. A mounted file such as `coins/bug-catcher-sam-coin.png` overrides both.

The [gym leader card backs and coins](artwork/gym-accessories.jpg) pair gold-bordered illustrations with enamel motifs. The bundled WebP files use the same names as the optional mounted sleeves and coins. Mounted images take priority for both the leader and players who equip the reward. The calendar continues to use Journey badges.

The painted deck gallery includes [Classic](artwork/decks-classic.jpg), [Modern](artwork/decks-modern.jpg), [trainer rewards](artwork/decks-trainers.jpg) and [custom covers](artwork/decks-custom.jpg). These AI-generated illustrations ship with the game. Player labels are rendered separately.

The [eight gym deck boxes](artwork/gym-decks.jpg) use AI-generated landscape illustrations with live title overlays. Each leader shares the illustration with their corresponding deck. Mounted deck and trainer box images still override their respective slots independently.
Replace any one through the mount using its matching filename stem. Keep lettering,
player portraits, deck boxes and sticker captions out of the images. Check the
center of the pavilion at phone width and check the pins at 27 px.
The self-contained SVG card back fallback keeps its vector insignia.

The [Journey map](artwork/journey.jpg) uses painted terrain by default. The [route paintings](artwork/routes.jpg) cover Viridian Forest, its exit, Route 3 and Mt. Moon. These AI-generated backgrounds can be overridden individually. Align replacement terrain to
the roads in `public/kanto-map.js`. Include landmarks in the painting and
leave roads, labels and encounter buttons to the game.

Story introductions reuse the encounter and playmat environment, including
[mounted or bundled gym interiors](artwork/gyms.jpg). Arcade CPU battles,
tournament bots and encounters without scenery use the academy hall
(`scenes/academy.webp`). Only human opponents use the five randomized venues.

The [second Journey set](artwork/routes-2.jpg) covers Route 4, Route 6,
S.S. Anne, Rock Tunnel, Lavender Town, Route 8, Cycling Road and the Safari Zone
in reading order. These AI-generated paintings appear in the encounter panel,
VS introduction and battle. Override S.S. Anne in `buildings/ss-anne.webp`
and the other seven locations in `routes/`.

The [third Journey set](artwork/routes-3.jpg) covers Route 15, Route 12,
Silph Co., Route 19, Seafoam Islands, Route 21, Cinnabar Lab and Route 22
in reading order. These AI-generated paintings use the same encounter, VS and
playmat slots. Override the two interiors in `buildings/` and the rest in `routes/`.

## Kanto finale

The [legendary encounters and Elite Four](artwork/finale-0.jpg) show the Power Plant,
frozen chamber, fire cavern and Cerulean Cave followed by the four League rooms.
The [remaining locations](artwork/finale-1.jpg) show Viridian Gym entrance,
Victory Road, Indigo Plateau, the introductory laboratory and four trade stops.
These 16 AI-generated backgrounds complete the Kanto set.

Use `routes/seafoam-islands-frozen-chamber.webp` and
`routes/victory-road-fire-cavern.webp` to override the two legendary encounters
that share a map location with a trainer. The ordinary Seafoam Islands and
Victory Road files apply only to the trainers. The other two legendary slots
are `buildings/power-plant.webp` and `routes/cerulean-cave.webp`.

## Trainer portraits

The [first portrait set](artwork/trainers-1.jpg) covers Sam, Ivy, Ben, Cal,
Lou, June, Gus and Finn. These AI-generated portraits use location backgrounds
and the repository character sheets for Sam, Ivy and Cal. Mounted files take
priority over bundled WebP portraits. Tournament bots Sam, Ivy and Lass use
the corresponding portraits when new posters are generated.

The complete [route trainer](artwork/portraits-routes.jpg),
[League](artwork/portraits-leaders.jpg) and [optional encounter](artwork/portraits-quests.jpg)
sheets show the default circular crops. Eight portraits come from
`trainer-assignments.zip`. The updated Cerulean Gym portrait replaces the archived Misty design. Remove or replace any older `trainers/misty.webp` override to see it. The remaining additions are AI-generated original
role and elemental designs. The golden crane, blue-and-white condor, volcanic vulture and
gray panther represent the four legendary battles. Reward cards remain
visible separately. Use the trainer filenames in the catalog to substitute
your own artwork. Trade portraits use the full trainer name, including the role.

## League battle entrances

Use the [battle entrance skill](../.agents/skills/battle-entrance-art/SKILL.md) and the [successful Dragonite prompt](PTCG-Academy-Art-Style-Guide.md#successful-dragonite-prompt) for deck member paintings. The table lists IDs, while [leagueLineups](../public/entrance.js) defines depth.

The encounter venue, fans, trainer and three deck members are independent layers.
Keep the original square portraits for the VS screen. The optional mounted
`entrances/` folder accepts transparent WebP or PNG files using the IDs below.
Match the trainer's face, hair, wardrobe, and expression to the corresponding
`public/art/trainers/` reference. Use a centered chest-up cutout with the entire
head in frame and a level shoulder crop at the bottom. Each supporter is painted separately on transparent stock. Use one
waist-up portrait per file, facing toward the right. Name each file
`fans-<trainer ID>-<role>.webp` (or PNG). For example, `fans-misty-coach.webp`
replaces only the coach. Position the portrait via its `data-role` attribute in
`brock.css`. The group handles the timed fade. A deck member painting occupies a roughly square, bottom-aligned
area above the nameplate. Leave transparent space around extremities. Check
the full composition at 16:9 and 9:16, including readability above the Skip button.

| Opponent | Trainer ID | Supporter roles | Deck member IDs |
| --- | --- | --- | --- |
| Brock | brock | hiker, climber, scout, junior, sibling | Brock's Rhydon (gym1-2), Brock's Graveler (gym1-40), Brock's Onix (gym1-69) |
| Misty | misty | coach, captain, swimmer | Misty's Starmie (gym1-56), Misty's Poliwhirl (gym1-53), Misty's Tentacruel (gym1-10) |
| Lt. Surge | lt-surge | officer, cadet, sergeant, sailor, mechanic | Lt. Surge's Magneton (gym1-8), Lt. Surge's Raticate (gym1-51), Lt. Surge's Pikachu (gym1-81) |
| Erika | erika | gardener, attendant, teacher, florist | Erika's Vileplume (gym1-5), Erika's Exeggutor (gym1-44), Erika's Gloom (gym1-46) |
| Koga | koga | scout, shadow, master, apprentice | Koga's Beedrill (gym2-9), Koga's Weezing (gym2-50), Koga's Kakuna (gym2-47) |
| Sabrina | sabrina | spoon, mentor, student | Sabrina's Alakazam (gym2-16), Sabrina's Haunter (gym2-55), Sabrina's Kadabra (gym2-58) |
| Blaine | blaine | volcanologist, scientist, chemist, quizmaster, researcher | Blaine's Arcanine (gym2-1), Blaine's Charmeleon (gym2-31), Blaine's Dodrio (gym2-32) |
| Giovanni | giovanni | guard, sentry, director, executive, administrator | Giovanni's Machoke (gym2-42), Giovanni's Nidorina (gym2-44), Giovanni's Nidorino (gym2-45) |
| Lorelei | lorelei | skater, explorer, dancer | Articuno (base3-2), Dewgong (base1-25), Lapras (base3-10) |
| Bruno | bruno | master, disciple, student, karateka, boxer | Hitmonchan (base1-7), Machamp (base1-8), Hitmonlee (base3-7) |
| Agatha | agatha | medium, channeler, elder | Haunter (base3-6), Gengar (base3-5), Golbat (base3-34) |
| Lance | lance | knight, captain, guardian | Dragonair (base1-18), Dragonite (base3-4), Gyarados (base1-6) |
| Champion Gary | champion-gary | academic, marshal, fanclub, reporter, photographer, fan, official, spectator | Wigglytuff (base4-19), Wartortle (base4-63), Kadabra (base4-46) |

### Pewter City composition study

Visit `/play/brock-review.html` on the game server to hold the scene open, switch aspect ratios and save the original mounted scans. For a portable copy run `node scripts/brock-review.mjs path/to/Brock.html`. The portable file embeds all three paintings, the venue, rocky ledge, trainer, cheering pair and badge. Toggle each team member independently or load a replacement for the current session. Neither version writes to the asset library.

| Layer | Full scan under the asset root | Transparent painting |
| --- | --- | --- |
| Rear, Onix | `gym1/69_hires.png` | `entrances/gym1-69.webp` |
| Near left, Graveler | `gym1/40_hires.png` | `entrances/gym1-40.webp` |
| Near right, Rhydon | `gym1/2_hires.png` | `entrances/gym1-2.webp` |

Standard numbered filenames and other supported image formats also work. Each painting takes precedence over its scan. The scan preview assumes a full portrait-format Gym Heroes card. It masks the printed art window and retains scenery inside it. A finished layer needs a separately painted transparent silhouette. Check that the rear figure clears both supporters, the near figures clear Brock’s face and title, and no card borders or text remain at 16:9 and 9:16. Compare ink, cel shadows, grain and warm skylight with the trainer at actual play size.

The battle uses bundled paintings by default. Mounted entrance paintings override them individually. Onix faces left in the source and is mirrored in the layout. A load error restores the regular introduction. Dashed guides only appear in review mode.

### Entrance integration checklist

1. Keep the approved transparent PNG unchanged outside the public directory. If an inline image has no accessible file, request that exact PNG in a ZIP or 7z archive. Inspect the archive and extract only the intended artwork. Verify the image visually, record its dimensions and SHA-256, and confirm it contains transparency. Never regenerate a missing approved master.
2. Encode a separate WebP under `public/art/entrances/<card-id>.webp`. Compare decoded dimensions and alpha byte for byte. For an unchanged direct import also compare RGB wherever alpha is nonzero. Preserve the original aspect ratio. Check file size before shipping.
3. For a replacement, reuse the registered slot. For lineup changes update [entrance.js](../public/entrance.js), the catalog and [artwork tests](../tests/artwork.mjs) together. Check mounted overrides when the game shows an older version. Verify the bundled layer with overrides absent.
4. Run `node tests/artwork.mjs` from the repository root. It checks deck membership, role order and file availability. Inspect the rendered scene separately at 1440×810, 1024×768, 768×1024 and 450×800. Check the entrance motion and settled frame, silhouette, apparent ground contact, trainer face, supporters, teammate overlap, captions and Skip control.
5. Submit the composed previews for approval. Check the diff for unrelated assets before publishing. Preserve the master and review record for future revisions.

### Shipped examples

- **Lance, Dragonite, front** — commit `a26d6b0`. The approved 1103×1426 PNG returned in an archive. Sharp WebP settings were quality 95, alphaQuality 100 and effort 6. The [386,852-byte export](../public/art/entrances/base3-4.webp) retained the alpha channel exactly. Gyarados remained rear and Dragonair middle. The approved PNG SHA-256 is `741e2e7d56dbfd35c54bb3f7fc60a960657da4568b26e3e169b1fe920b98358c`.
- **Bruno, Machamp, front** — commit `2b8587b`. The user selected [direct import](../public/art/entrances/base1-8.webp). Lossless WebP retained every visible pixel. A Bruno-specific [CSS transform](../public/brock.css) rotates the displayed layer 54° clockwise and raises it 6%, preserving the source orientation in the file.

### Classic Mode Pokémon variants

The long-term goal is three distinct approved paintings per species in Classic Mode. Count each pose once across card IDs, corrections and file formats. Keep unused transparent originals under `artwork/classic/<species>/` outside the public bundle.

| Species | Active pose | Approved spare | Third pose |
| --- | --- | --- | --- |
| Hitmonchan | [Bruno’s foreshortened jab](../public/art/entrances/base1-7.webp) | [Wide jab](../artwork/classic/hitmonchan/wide-jab.png) | Open |
