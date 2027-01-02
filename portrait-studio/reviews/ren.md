# Ren · coastal ranger

Autonomous review draft for Trainer Studio. Choose Ren in the [standalone build](../Trainer-Studio.html). Noa remains the opening example. Ren has a separate save slot. No game changes, independent sign-off or production promotion.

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
