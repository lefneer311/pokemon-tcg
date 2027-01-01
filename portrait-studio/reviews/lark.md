# Lark · Three-quarter autonomous review

**Candidate R1. Human art approval pending.** Commissioned on feature/painted-avatars from 3ef7cde. The user authorized internal checkpoints for this experiment. No permanent approvals, production library promotions or changes to the live game.

![Lark at the harbour](../assets/three-quarter/lark/harbour.png)

## Native evidence

- [Doll](../assets/three-quarter/lark/doll.png) · [Overlay](../assets/three-quarter/lark/overlay.png) · [Coordinates](../assets/three-quarter/lark/map.json) · [Bare braid](../assets/three-quarter/lark/bare-route.png)
- [Shirt](../assets/three-quarter/lark/shirt.png) · [Shirt with braid](../assets/three-quarter/lark/light.png) · [Knit](../assets/three-quarter/lark/knit.png) · [Coat without vest](../assets/three-quarter/lark/jacket.png) · [All layers](../assets/three-quarter/lark/full.png)
- [Cedar trail](../assets/three-quarter/lark/forest.png) · [Blue hour](../assets/three-quarter/lark/evening.png) · [Coat material separation](../assets/three-quarter/lark/blue-coat.png) · [Saved selection](../assets/three-quarter/lark/choices.json)
- [Player](../assets/three-quarter/lark/player.png) · [Game sizes](../assets/three-quarter/lark/sizes.png) · [Eye grid](../assets/three-quarter/lark/eye-grid.png) · [Cyan and magenta](../assets/three-quarter/lark/extremes.png)
- [Isolations 1](../assets/three-quarter/lark/parts-01.png) · [Isolations 2](../assets/three-quarter/lark/parts-02.png) · [Stacks 1](../assets/three-quarter/lark/stacks-01.png) · [Stacks 2](../assets/three-quarter/lark/stacks-02.png) · [Early and corrected collar](../assets/three-quarter/lark/corrections.png)

## Internal decisions and departures

Lark is a new adult field cartographer turning toward the light. The native grid is 1254 square, origin top left. Viewer right is near. The far pupil, concealed piercing, both brow arcs and eyewear bridge are projected targets on blank anatomy. The far earring peeks from behind the cheek. The right temple ends at the visible ear. The crown has limited overhead space. No movement of the doll or reuse of another doll's coordinates.

The bilateral support check passed in a temporary library. White circles mark contacts, cyan curves follow anatomical and attachment guides, amber marks the face, throat and scalp regions. The fixed coordinates measure registration drift only. They do not estimate cloth pressure or certify visual fit. [Fit profile](../assets/three-quarter/lark/profile.json) includes positive and exclusion samples. Interior samples were selected on the first fit for regression, not blind prediction.

The braid passes behind the head, clears the near ear and comes forward along the neck. Native horizontal spans of the opaque weave follow. The numbers give left edge, median and right edge of alpha above 155, rounded down.

| Row | Light | Coat |
|---|---|---|
| 623, neck | 755 / 828 / 906 | 755 / 834 / 919 |
| 755, turn | 742 / 821 / 909 | 724 / 822 / 911 |
| 844, slope | 699 / 767 / 835 | 718 / 789 / 872 |
| 920, collar | 672 / 744 / 814 | 730 / 787 / 858 |

The binding sits around (780,1038) or (812,990) on the coat. Below it the free ends flare toward viewer right. The supported section turns inward by 84 px on light clothing versus 47 px over the heavier coat. The outward flick suggests motion and is the largest departure from a still, gravity-led fall. There is no independent receiver shadow pass. Check weight and contact before repeating this design.

## Quality variance

Internal Academy §10 estimates, 0–2 per criterion. The target is 2 throughout. These are subjective assessments of the submitted files.

| Criterion | Estimate | Observation |
|---|---:|---|
| Style | 2 | Warm grain and fine dark contours survive the independent fits. |
| Palette and light | 2 | Copper highlights, ivory and ochre follow light from upper left. |
| Identity | 2 | Clear leftward gaze and open smile across both outfits. |
| Composition | 1 | Very tight top margin. The bright braid tail competes with the face. |
| Technical | 2 | Native alpha, isolated parts, masks and scene exports checked. |
| Game readability | 1 | Face reads in simulated crops. Thin gold frames and jewelry recede at 32–42 px. Live game evidence pending. |
| Provenance | 2 | All new art sources retained. Two existing registered scene plates reused. |
| Visual QA | 1 | Review braid movement, far earring visibility and the high tilt against the far rim. |

**13/16 against the proposed 14/16 threshold.** Hold catalog replication for human review. The grid reads Small to Large downwards and Lowered, Natural, Raised, High across. Prioritize a restrained tassel and more headroom on the next commissioned revision. The far ear position cannot be observed directly. Avoid inventing a second visible ear to explain the drop.

## Production record

[Process, prompts and fitting recipe](lark-process.md) · [Defects and approximate effort](../expansion.json) · [Paint and masks](../assets/three-quarter/lark/project.json) · [OpenRaster master](../assets/three-quarter/lark/lark.ora) · [Fit report](../assets/three-quarter/lark/review.json) · [Locality counts](../assets/three-quarter/lark/qa.json)

The source sheets were generated independently. Node raster sampling and studio compositing replaced interactive painting in Krita, which was unavailable here. The OpenRaster archive holds the native doll and 22 fitted layers, including hidden light variants. Its merged preview is the browser export. Use the studio JSON for masks, pigments, registration and fitting. Native Krita opening remains unverified.

Thirteen browser stacks cover the doll and each outfit × hairstyle, with accessories varied. All 384 selectable stacks have registered roles. They were not all rendered. The full desk export matched the player PNG byte for byte. The saved woodland selection restored exactly. Five accessory/fringe switches returned to the original full image. Locality probes included extreme iris colors and rejected synthetic neck marks, substituted doll ownership and invisible changes. The initial shoulder-only check missed 2,348 exposed pixels along the bottom four rows. The corrected sample has zero exposed pixels in the same test. Keep bottom-row checks and final-position material checks for subsequent dolls.

### Validation handoff

Checks concluded at approximately 23:08 UTC, about 19 minutes elapsed from the first workspace check, including image waits, implementation, diagnostics, documentation and repeated tests. The estimated 3.45 active fitting minutes are a subset of elapsed time. This is one run and cannot predict the average cost of future poses.

The registry validated 751 files, 69 Node tests passed, and browser, bridge and batch rehearsals passed. The final project hash matches its independent batch report. The archive passed ZIP integrity checks and the 23 source rasters matched the fitted exports. No live game testing or deployment. Next decision is the visual review of this exact candidate.
