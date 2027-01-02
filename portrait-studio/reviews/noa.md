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
| 19–21 | Twelve pigment channels and independent piece overrides. [Matrix](../assets/noa/matrix.png) shows medium natural eyes at 84 px. Columns group three hairstyles within each outfit. Rows are 32 toggle masks per expression, smile first. [Preview checksums](../assets/noa/matrix.json) cover 32,256 transparent combinations in nesting order, with sizes and tilts from eyes.mjs and toggles, outfits and styles from choices.mjs, then frameFits when glasses are on. Each layer was rendered at native scale, reduced and composited at 84 px. Each preview had opaque central coverage and a distinct 32-bit FNV-1a checksum. Color and background permutations excluded. This checks variation only. |
| 22 | Pending human and independent assessment. Recheck the far collar tip, viewer-right shoulder roll, both armhole endings and the weight of the braid across the jacket. No production promotion. |

## Effort and provenance

Ten generated sources cover the doll, features, shirt, knit, jacket, jewelry, curls, extension kit, original bow and replacement accessory sheet. Each was generated for this run from the new doll or its new parts. Reused only the studio's two registered scene backgrounds. No Lark or Mira paint. Fitting used raster placement, local deformation, depth ordering and masks on a 1254 square canvas. The facial revisions used placement and scaling of the same source sheet. Working time by stage was not instrumented. See expansion.json for 15 findings including 11 open inspections. Color masks are approximate, especially around fabric highlights and metal trim.

## Fit revision for review

[Six frame fits at native resolution](../assets/noa/frames.png) show round on the left and soft square on the right. Read down for small, medium and large. The two styles share the original gold wire paint. Each has its own fitted rims, bridge span and temple length. The frame controls appear when glasses are on. Older saves default to medium round. The thumbnail matrix shows only that default and glasses off.

The closed smile moved left and up five pixels with a slight tilt. The open smile and eye and brow exports are unchanged. Compare the stud centers with the lower lobes, the chain drop with the clavicle and the pendant with each collar. Both collars use the doll silhouette to hide the rear turn. Check the cuff interiors against the exposed arms. The upper plait widens toward the ear and the bow turns with its binding. Check for residual gaps at the temples and judge whether the ribbon and necklace still look flat. See the accessory revision below.

## Accessory repaint

The [new sheet](../assets/noa/silk-source.png) replaces both the original ribbon and necklace. The [light fit](../assets/noa/trail.png) and [coat fit](../assets/noa/study.png) use separate knot placements with shadows clipped to the corresponding braid. The chain starts at the high neck contacts, drapes asymmetrically and suspends a rigid drop. Inspect the clearance above the placket in [jewelry](../assets/noa/jewelry.png). Both cuff openings follow the rolled edge into the original skin. Compare the six temple arms at the superior ear roots against the [overlay](../assets/noa/overlay.png).

Run `python tools/noa_fit_check.py` in the batch environment for native contact probes. These probes cover placement and continuity. Weight, perspective and contact shadows remain for artistic review.

## Right armhole revision

Compare the [shirt](../assets/noa/shirt.png) and [vest](../assets/noa/knit.png) on the viewer's left. The [uncut knit](../assets/noa/uncut.png) carries the ribbing under the arm. The [visible layer](../assets/noa/pine.png) yields to the sleeve at its inner seam and follows the projecting corner of the cuff. At row 1222 the visible knit now starts at x 327, previously x 285. The native contact check tests the foreground sleeve, underlying knit and adjacent vest coverage separately. Refit the holdout for a new sleeve.

## Lower arm revision

The shirt openings now follow the painted lower hems to the doll's outer arm contours. The shirt lining remains behind each arm. Inspect both edges in [ivory](../assets/noa/shirt.png) and [Blue hour](../assets/noa/blue.png). The skin comes from the unchanged doll. The corrected knit and its underlap are unchanged. The native fit check now samples across the openings and checks for continuous hem ink.
