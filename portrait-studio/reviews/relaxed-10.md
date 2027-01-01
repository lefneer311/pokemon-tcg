# Gate 10 · Material review

2027-01-01 workspace clock · feature/painted-avatars · relaxed-r1 · dye-r1

[Open the desk project](../assets/front/relaxed/dye-r1/project.json) using the [material controls](../AUTHORING.md#shared-material-controls). Original is the unchanged R6 coat view. The comparison reads left to right, original, Honey and Harbour above Pale, Midnight and Festival.

![Six equal-scale coat portraits](../assets/front/relaxed/dye-r1/comparison.png)

## Full-size transparent exports

| Palette | Short hair with shirt | Light braid over vest | Raised collar braid |
|---|---|---|---|
| Honey | [Shirt](../assets/front/relaxed/dye-r1/Honey-shirt.png) | [Vest](../assets/front/relaxed/dye-r1/Honey-vest.png) | [Coat](../assets/front/relaxed/dye-r1/Honey.png) |
| Harbour | [Shirt](../assets/front/relaxed/dye-r1/Harbour-shirt.png) | [Vest](../assets/front/relaxed/dye-r1/Harbour-vest.png) | [Coat](../assets/front/relaxed/dye-r1/Harbour.png) |
| Pale | [Shirt](../assets/front/relaxed/dye-r1/Pale-shirt.png) | [Vest](../assets/front/relaxed/dye-r1/Pale-vest.png) | [Coat](../assets/front/relaxed/dye-r1/Pale.png) |
| Midnight | [Shirt](../assets/front/relaxed/dye-r1/Midnight-shirt.png) | [Vest](../assets/front/relaxed/dye-r1/Midnight-vest.png) | [Coat](../assets/front/relaxed/dye-r1/Midnight.png) |
| Festival | [Shirt](../assets/front/relaxed/dye-r1/Festival-shirt.png) | [Vest](../assets/front/relaxed/dye-r1/Festival-vest.png) | [Coat](../assets/front/relaxed/dye-r1/Festival.png) |

[Small sizes on dark](../assets/front/relaxed/dye-r1/sizes.png) · [Combination report](../assets/front/relaxed/dye-r1/review.json)

## Material decisions

The user approved the [R6 fits](relaxed-09f.md) at 85651ac. The starting decision record is b9169ce. The only paint input is chestnut6-project, including its original doll, feature layers and garment masks. No new generated art, external references or licensing changes. All registration, layer data, locks and contacts survive unchanged. Both braid routes still need manual selection.

[Mask recipe](../relaxed-dyes.mjs) uses Node and ImageMagick to produce 31 embedded grayscale selections. The desk links each selection to its source digest. Hair spans back, crown, fringe and both braids. Brows are independent. The iris masks intersect the original selections with amber pigment to protect pupils, lashes and catchlights. Ribbon includes the elastic and both bows. Frames, jewellery metal and stones are independent. Shirt, knit, yarn highlights, coat and lining have separate responses. Fasteners link shirt and coat buttons with bow hardware. The doll, nose and mouth have no dye channels.

The first light coat amplified grain and the dark shirt had chalky highlights. The new response uses a pivot per material, mixes 15% of the source pivot into the target and limits highlight gain for pale fabrics. Changing rear hair also shifted the central face by up to two RGB levels through the slightly translucent doll. The rear hair mask now feathers out from doll alpha 170 to 240. This affects only the covered part of the hair selection.

## Reproduction and checks

Use the preset names above, default eyes, default stack for coat. For vest hide lining, plum, braid and bow and show braid-light and bow-light. For shirt also remove both vest pieces, fringe and both light hair extensions. Leave all accessories active. Save Festival with the default coat stack for the batch. From portrait-studio run the following in the fit environment with fresh output paths.

```sh
python tools/fit_batch.py /tmp/festival.json assets/front/relaxed/chestnut-r6/profile.json /tmp/results --review /tmp/review
```

The browser exercise checked reset against the exact R6 assembly, undo, redo, and save and reopen with a synthetic material. The native mask scan checked nonempty selections, disjoint channels on each source and no selection outside painted alpha. Negative tests reject changed owners, duplicate bindings, invalid colors and invalid pivots. All 15 outputs preserve alpha and the central face sample within each wardrobe.

The registry, all 59 Node tests, browser checks and bridge rehearsal passed. Festival passed 22 isolated layers and 21 combinations with reverse replay. The batch coat output matched the interactive Festival export byte for byte.

## Artistic review pending

Honey and Harbour are the everyday candidates. Check the ivory shirt folds, hair grain, hardware edges and iris highlights. Pale, Midnight and Festival test extremes. In particular, Midnight loses some separation between dark braid locks at small sizes. Yarn highlights and stones use source-specific color thresholds. Inspect those boundaries before reuse.

Provisional Academy §10 assessment at studio size gives 2 each for style, identity, composition, technical output and provenance. Existing painted edges, anatomy, crop and native transparent canvas are preserved. Palette and visual QA each score 1 pending the extreme-color review. The 340, 84 and 40 pixel reductions are diagnostic. Runtime and circular crop readability remain pending. Hold Gate 11.
