# Revision 15 · Painted portrait workshop

[Offline studio](../../previews/studio.html) · [Portraits](portraits.jpg) · [Uncovered bases](bases.jpg) · [Pigment test](pigments.jpg) · [Swaps](wardrobe.jpg) · [Laboratory checks](lab-sheet.png) · [Calibration](calibration.png)

Use **Download raw file** on the studio page, then open the saved HTML in a browser. It works offline. This review branch is independent of the game and requires no TrueNAS changes.

![Nine actual studio renders](portraits.jpg)

## Review a profile

1. Choose a portrait in **View**. The rows show Bluff, Academy, Woodland, then Ridge, Harbor, Meadow, then Laboratory, Coast, Pass.
2. Expand **Artist calibration** and click **Inspect blank head**. Check both ear roots, the scalp, jaw and neck. Return to the portrait and toggle features individually. Scars, freckles and beauty marks belong to the base.
3. Select **Back hair → Short** for the nape or **Braid** for the Woodland plait. **Hair** colors both hair layers. **Tie** appears for the braid. Try a contrasting tie and swap outfits. Check Ridge in **Ranger** and the zipped neckline in **Pass**.
4. Use **Mirror image** to reverse the subject on the fixed scene. Drag a landmark or edit its coordinates. Layer adjustments are per selection. Export the calibration and keep a separate record of appearance choices. Save PNG exports the 1024-square portrait.
5. Switch to **Master painting** for the laboratory reference. For the eight new profiles use their reference overlay to compare the former master with the current assembly. Their calibration profiles have new IDs because their anatomy has changed.

## Production record

Eight transparent image-generation sheets, December 31, 2026. The project references, briefs, generation prompts, [output IDs](sources.txt) and lossless WebP sources are kept together. The tool did not report seeds or a model version. The nine original designs and frozen laboratory references remain the benchmark.

| Source | Application |
| --- | --- |
| baseA, baseB | Eight painted heads and necks without facial features or hair |
| coatsA, coatsB | Eight garment silhouettes, including continuous ranger suspenders and an upright mock neck |
| hair, braid | Hair pieces, short nape, ponytail, waves and a plait with separately colored wrap |
| turns, hats | Foreshortened eyes, brows and expressions, angled headwear and frames |

The workshop combines new sheets with existing forward artwork, approved laboratory layers, and two turned nose details. Revision 14 mouth cutouts are excluded. Every profile exposes the same eleven selectors. The renderer uses pose-specific artwork where available, shared painted pieces, per-profile landmarks, neckline clipping and reflection. Some alternatives still share a single painting across turns, particularly clothing and hair. Native sheet crops vary in resolution. Inspect those fits at full size before production. These studies have no final art sign-off.

## Reproduce and inspect

Run from the branch root with Node, ImageMagick, Playwright and Chromium. Set CHROMIUM if it is installed outside /usr/bin/chromium.

- Run `node slice.mjs` when a source sheet changes. Run `node register.mjs` after changing measurements or the catalog. The former `extract.mjs` is for the historical study only.
- Run `node build.mjs` to validate the shared catalog and package the offline studio. Keep production sources and proofs outside the runtime library.
- Run `node assembled.mjs`, `node check.mjs`, `node ensemble-test.mjs`, `node ensemble-ui.mjs` and `node calibration-test.mjs`. Preserve all three approved laboratory files. Inspect every selector on each base and check for exposed gaps in the blank face.
- Run `node proof.mjs` to refresh these review sheets. For larger selector comparisons run `node inspect.mjs hair length headwear jacket`. The resulting JPEGs go to /tmp. Compare the renders with the [fitting checklist](../../FIT-CHECKS.md). Record defects before any promotion.
