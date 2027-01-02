# Noa · island radio

[Harbour](../assets/noa/harbour.png) · [Woodland](../assets/noa/woodland.png) · [Blue hour](../assets/noa/blue.png) · [Transparent](../assets/noa/transparent.png) · [Game sizes](../assets/noa/sizes.png)

Review the gaze, mouth, shoulder turn and weight of the braid before inspecting the guides. Compare the [shirt](../assets/noa/shirt.png), [vest](../assets/noa/knit.png), [jacket](../assets/noa/jacket.png) and [ensemble](../assets/noa/ensemble.png) on the same canvas. The doll's left is viewer right.

## Scope and replay

This is a self-audited experiment. The user declined independent agents for this run. Partial feedback changed the fit during development. No blind decision, production registration freeze, final score or independent stage clearance is claimed. Keep the formal run pending. No game changes.

From portrait-studio run `node serve.mjs` and append `player.html#noa` to the printed URL. Choose a wardrobe, expression, hair, eye setting and optional accessories. Use the pigment controls to change an individual piece or a linked group. [Import these choices](../assets/noa/choices.json) to reproduce the woodland view. The blue view adds the Blue hour preset. Saves are scoped to Noa.

[Layered OpenRaster](../assets/noa/noa.ora) · [Fitting desk project](../assets/noa/project.json) · [Map](../assets/noa/map.json)

## Stage record

| Steps | Evidence and limitations |
|---|---|
| 01–02 | [Brief](noa-brief.md) and original [continuous doll](../assets/noa/doll.png). Level frontal head, one light from the upper left, lowered viewer-right shoulder. |
| 03–05 | [Overlay](../assets/noa/overlay.png), [quiet](../assets/noa/closed.png) and [laugh](../assets/noa/open.png). Used frontal 2D construction, paired pupils at y 427, bridge near x 625 and a shallow lip curve. No separate depth model or independent fixation proof. Revised nose scale about 7%, lowered the nose, raised both mouths 15 pixels and shifted them toward viewer right. |
| 06 | Provisional native working registration only. Verified support paths, project, exported layers and ORA archive. Krita unavailable. The synthetic batch rehearsal covers the bridge. No interactive Krita round trip. |
| 07–09 | Corrected collar roots, lifted the vest shoulder line and followed each sleeve seam independently. Compare [uncut knit](../assets/noa/uncut.png) against the masked front. Shirt-specific collar clearance is baked into the fitted vest. Refit before using a different shirt. The coat works with or without this vest. No separate rear garment pieces. |
| 10–14 | [Native eye settings](../assets/noa/eyes.png). Top three rows show spectacles and bottom three bare eyes. Each group runs small through large. Columns follow lowered, natural, raised, high. Mouth substitutions share the same brows, gaze and cheeks. |
| 15–18 | [Jewelry](../assets/noa/jewelry.png), [short crop](../assets/noa/pixie.png), [braid route](../assets/noa/route.png), [light fit](../assets/noa/trail.png). Removed a chain overhang. Moved the upper plait inward after its root crossed the cheek and left air between neck and coat. Separate garment-dependent braid and bow placements. |
| 19–21 | Twelve pigment channels and independent piece overrides. [Matrix](../assets/noa/matrix.png) shows medium natural eyes at 84 px. Columns group three hairstyles within each outfit. Rows are 32 toggle masks per expression, smile first. [Preview checksums](../assets/noa/matrix.json) cover 9,216 transparent combinations in nesting order, with sizes and tilts from eyes.mjs and toggles, outfits and styles from choices.mjs. Each layer was rendered at native scale, reduced and composited at 84 px. Each preview had opaque central coverage and a distinct 32-bit FNV-1a checksum. Color and background permutations excluded. This checks variation only. |
| 22 | Pending human and independent assessment. Recheck the far collar tip, viewer-right shoulder roll, both armhole endings and the weight of the braid across the jacket. No production promotion. |

## Effort and provenance

Nine generated sources cover the doll, features, shirt, knit, jacket, jewelry, curls, extension kit and bow. Each was generated for this run from the new doll or its new parts. Reused only the studio's two registered scene backgrounds. No Lark or Mira paint. Fitting used raster placement, local deformation, depth ordering and masks on a 1254 square canvas. The facial revisions used placement and scaling of the same source sheet. Working time by stage was not instrumented. See expansion.json for seven findings including three open inspections. Color masks are approximate, especially around fabric highlights and metal trim.
