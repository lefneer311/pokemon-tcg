# Revision 18 · Artistic review of the Woodland master

The original gaze, laugh, freckles and plait remain intact. The transparent assembly matches every alpha value and every visible RGB channel. RGB stored under zero alpha in WebP is undefined and excluded from comparison. The default Chromium export matches the original assembled PNG exactly. Both sides of the neck and the vest continue below the exposed ear in the uncovered plate.

The registration overlay records inferred points. The earlier removals sheet documents the six original feature toggles. The current test repeats the toggles and checks restoration, mirroring, every displayed choice and each pigment control. Review proof.png in studies/18 for the updated stress colors and swaps.

| Academy criterion | Master assessment |
| --- | --- |
| Style | 2 · original contours and cel shadows retained |
| Palette | 2 · native upper-left sunlight and warm hair |
| Identity | 2 · matching gaze, freckle pattern and smile |
| Composition | 2 · shoulder turn and braid read at portrait scale |
| Technical | 2 · 1024-square visible pixels verified |
| Readability | Pending actual game integration. Offline thumbnail and versus comparison supplied |
| Provenance | 2 · project original and generated underpainting recorded |
| Visual QA | 1 · alternate fit and pigment edges need further work |

**Decision requested for the original Woodland master only.** No production sign-off. Close inspection of extreme dyes can reveal fine edge fringes. Check the brow tail without bangs, the coat opening and hair under hats before accepting variants. The alternate hair, frame and garment trials reuse existing artwork. Remaining catalog combinations require dedicated pose work and independent review. No user approval has been recorded.

## Revision 22 development checkpoint

The earlier decision request is historical. The project owner approved the Revision 21 master as recorded in approval.json. A–E pass. F has 14 registered candidates and 36 missing choices. The earlier validation images do not cover this catalog.

[Fit proof](../../../studies/22/fit.webp) shows original, dyed Brass and mirrored bare head with guides. The first render exposed the temple over the side sweep. After splitting the draw order at the hinge, the arm disappears behind the hair. AV-014 samples that area and the bare-head regression checks ear contact. Frame pigment isolation, removal and guide exclusion from export passed. Full variant review and game-size acceptance remain open.

### 22F hair checkpoint

[Workshop comparisons](../../../studies/22/hair.webp) generated with `node studies/22/hair-proof.cjs`. Inspected default, sweep alone, braid alone, Crop, Curls and mirrored Feather with independent blue hair and cyan wrap. Native crops exposed an abrupt end to the arch and a braid fragment. The first Curls registration intruded on the brow zones. Adjusting the fringe exposed a temple gap that required a rear lock.

- `node studies/22/hair.cjs` measured 0 versus 158 changed red-channel samples at the exposed arch and 147 versus 0 residual nape pixels for 21 versus 22. The final temple sample has zero fully transparent pixels.
- `node studies/22/register.cjs previews/woodland-22.html --check` verified registered outputs. The matrix has 19 registrations and no invalid entries. A–E still pass, including exact reconstruction.
- `node .agents/skills/avatar-review/check.mjs review woodland` stops at F. Remaining choices include Undercut, Breeze, Fringe, Tousled, Wisp, Short, Bob, Waves, Ponytail, Attentive, Poised, Lifted, Bold, Button, Smirk, Wire, Hoops, Gold, Turquoise, Star, Piercings, Plum coat, Varsity, Bluff, Academy, Ranger, Harbor, Meadow, Pass, Artist and Cap.

Manual review of the exposed brow weight, contours under every hat, extreme dyes, NPC and in-game comparisons remains open. No artistic score or release decision.

### 22F full catalog fitting · development candidate

The 31 pending IDs listed above now have individual 1024 px registrations using existing project artwork. This supersedes the earlier partial inventory. The 50 entries apply to Woodland only. No new master, generation or production promotion.

- [Face details](../../../studies/22/details.webp) and [clothing](../../../studies/22/coats.webp) show the near ear, eye depths, bridge, hinges and garment openings. The original Poised samples carried brow strokes. The unclipped control in studies/22/check.cjs reproduces the error in both corridors. The candidate clears both. The laboratory piercing crop included skin when inspected on teal. Two isolated gold studs now follow the visible helix. Check the wire temple and jewelry seat at native resolution.
- [Hair and hats](../../../studies/22/locks.webp) show both orientations. Undercut, Breeze, Tousled, Wisp and Cap initially crossed protected samples. Placement was revised with the original exclusions in place. Inspection of brim edges with bulky waves, the nape on Short and fine strands on Fringe remains a manual task.
- Native garment checks revealed old vest pixels and a repeated shadow. The revised neck samples below the jaw shadow and follows an opening per garment. Check the join at the clavicles on Academy, Bluff and Plum coat and the secondary dye on light fabric. Color separation on alternate garments uses source swatches and is approximate.
- The first export failed the opacity requirement on small or resampled parts. Registration now rejects peak alpha below 253 and restores only the highest coverage level to 255 on near-opaque parts. The validator thresholds are unchanged.
- studies/22/evidence.cjs compares the default with the master, checks reset and removals, exercises each selector and pigment, and records the 96 px crop and the laboratory pairing. The versus sheet is a studio comparison. Live game review, independent scoring and artistic approval are pending.

### 22F refit against Laboratory

Compared the [paired renders](../../../studies/22/comparison.webp) with af75d51. Plum now carries the painted Laboratory clavicle and shirt opening, and mirrored Varsity closes the rear gap. Spruce, Cap and Artist retain more of the lower painted contour. Wire sits closer to the eyes and the open hoop meets the lobe. The frozen Woodland master remains the default.
Running node studies/22/seams.cjs against the old preview failed as expected. Boundary counts for Spruce, Cap and Artist fell from 50/202/50 to 0/9/0. Plum variation rose from 19 to 75, with mean seam change 2.21 on a 255 scale and hoop contact present. These samples cannot judge every flyaway or garment tint. Review the Academy opening, extreme dyes on Plum, the bow seat and mirrored hinges at native resolution before approval.

### Depth and material study after f7e8102

[Matched views](../../../studies/22/depth.webp) use the unmirrored Left pose at default offsets. The earlier build exposed the far pad, painted the crown interior and tiled the Coast opening. Run node studies/22/perspective.cjs against that preview and the rebuilt studio. The former failed all four pad cases. Current controls restore the frame on nose removal, preserve the bill, and show matching Coast and Varsity samples. On #1d6ad0 the twelve alternate median blue values changed from 89–195 to 203–207 versus braid 195. The default painting remains the reference.

The common extended underlay serves eight alternate jackets. Plum keeps its own deeper chest painting. Woodland keeps the original. The current garment paths approximate foreground fabric. Inspect the temple edge, neck joins and shirt openings at native scale before accepting them. Full color and pose combinations, live game review and artistic scoring remain pending.

## 22D–E rejected · 88d808d

Left pose, unmirrored, default colors, Foundation plus finish and hair. The original workshop fails node studies/22E/check.cjs on protected eye pixels at y304. See studies/22D/README.md for reproduction, measurements and proof paths. The replacement diagnostic checks all 32 combinations of collar and jacket together, both eyes independently, nose and smile. The active render preserves the jaw shadow and open collar. Hair-only, complete brows, dye and fitted swaps remain pending. No artistic submission.

## Near eyebrow 01 · Component review only

See studies/22D/brow/README.md for source, registration, removal evidence and remaining limitations. The 64 combinations cover the previous five controls plus the independent near brow. Far brow, rear hair, sweep, braid and wrap stay withheld. No assembly decision.
