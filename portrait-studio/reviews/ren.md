# Ren · coastal ranger

Autonomous review draft for Trainer Studio. Choose Ren in the [standalone build](../Trainer-Studio.html). Noa remains the opening example. Ren has a separate save slot. No game changes, independent sign-off or production promotion.

## Trainer Studio collection · revision 2

Compare [original eyes](../assets/ren/woodland.png) with [revised eyes](../assets/ren2/woodland.png) or compare the [original](../assets/ren/harbour.png) and [revised](../assets/ren2/harbour.png) frames. The native eye pivots move from 483 and 734 to 503 and 714 at y 459. The original pixels still rotate and scale about their own pupils. The new front-facing pairs use the same output contacts. This is a studio fit override only. The r1 project, its landmark file, source doll and garments are unchanged.

| Full-size look | Selection |
| --- | --- |
| [Trail](../assets/ren2/trail.png) | Bright eyes, fine brows, button nose, joy, quiff, cascade, curl, ribbon braid, laurel, round frames, sun and leaves |
| [Port](../assets/ren2/port.png) | Focused eyes, arch, slim nose, smirk, waves, shag, compass, braid, small soft squares, moon and stars |
| [Dusk](../assets/ren2/dusk.png) | Dreamy eyes, bold brows, broad nose, grin, windswept crop, braid, large rounds and turquoise |

Three transparent source sheets generated for Ren use the r1 woodland view as reference. See [face](../assets/ren2/sheet3.png), [hair](../assets/ren2/sheet4.png) and [metalwork](../assets/ren2/sheet5.png). Fitting is in atelier-fit.mjs. The first round frames had clipped rims and the plait covered an earring. Revised the rim mask, attached separate temples and occluded the root behind the jaw before painting the earrings. Inspect the braid transition and clip depth across fringes. The browser check compares five full renders and samples iris position for four styles at three sizes and four angles. These checks do not cover every outfit and accessory permutation. The matrix below belongs only to the earlier draft.

## Original draft · revision 1

| Native portrait | What to inspect |
| --- | --- |
| [Harbour](../assets/ren/harbour.png) | Smile, glasses at the temples, feather against the swept hair, raised collar and knit |
| [Woodland](../assets/ren/woodland.png) | Laugh without frames, windswept hair, ponytail, exposed sleeve openings |
| [Coast](../assets/ren/coast.png) | Short back, shirt alone, hair #40325a, irises #427b95 and shirt #67baca |
| [Transparent](../assets/ren/transparent.png) | Silhouette and ear contact without scenery |
| [Face](../assets/ren/face.png) · [eye sheet](../assets/ren/eyes.png) | Size increases down each group. Columns run from lowered through high. Compare pupils and brow clearance with and without frames. |

## Authoring record

Six new generated raster sources in [the asset directory](../assets/ren) supply a continuous doll, features, locks, gear, shirt and outerwear. Noa supplied the quality benchmark. Ren has his own [registration overlay](../assets/ren/overlay.png), 35 contacts and 14 paths including throat and face protection. The two existing scenes are shared. The [project](../assets/ren/project.json) holds the fitted pixels and dye masks. The [OpenRaster stack](../assets/ren/ren.ora) contains the doll and 19 separable parts with the default transparent preview. Archive contents checked against their PNGs. No manual Krita round trip.

The first fitting exposed bare shoulder, an outward vest edge and stray spectacle tips. Corrected the shirt coverage, trimmed the vest return and masked the two stray frame fragments after inspecting the native face. The pendant follows the chest and the pin uses a local contact shadow. Check the pin on both fronts in particular. Its placement is shared, so the lower edge may read differently against each fringe. The ponytail replaces a tied braid for this pose. This pass offers one frame shape and one eye painting with twelve fits. It does not reproduce Noa's full option inventory.

## Reproduction

Run `python tools/ren_matrix.py` here with Playwright and system Chromium. [The sheet](../assets/ren/matrix.png) shows the 1,536 medium natural stacks. The [manifest](../assets/ren/matrix.json) also covers all other eye settings. Mask bits in ascending order represent glasses, necklace, left earring, right earring and pin. The check composites cached 84 px layers and fingerprints the results. Distinct fingerprints measure option coverage only. Native comparisons in `tools/browser_check.py` cover Harbour and Woodland. Other combinations still need artistic review.
