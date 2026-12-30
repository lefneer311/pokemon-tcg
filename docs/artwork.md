# Mounted artwork

Use the existing read-only `/assets` mount. The usual TrueNAS host path is
`/mnt/vApps/ptcg-academy/assets`. All images are optional. The
[filename catalog](artwork.csv) lists the available slots. Its paths use PNG
as an example. JPG, JPEG and WebP work too. Keep one image per slot. Put
files directly inside the folder, without nested subdirectories.

| Folder | Example filename | Where it appears | Suggested canvas |
| --- | --- | --- | --- |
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
  example, Sam uses Bug Catcher Sam. A missing legendary portrait falls
  back to its card illustration.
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
