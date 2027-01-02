# Lark · Stage 03 · construction review

Draft only. Inspect the [bare doll](../assets/three-quarter/lark/doll.png), [narrow opening](../assets/three-quarter/lark-stage03/contour.png) and [wide opening](../assets/three-quarter/lark-stage03/opening.png) before opening the technical diagrams. Describe where each eye looks with the other covered. Does the mouth turn with the chin in both views? Does the far corner sit on the cheek? Record any uncertainty before reading below.

## Construction record

[Native overlay](../assets/three-quarter/lark-stage03/construction.png) · [Plan and profile](../assets/three-quarter/lark-stage03/depth.png) · [Model](../assets/three-quarter/lark-stage03/geometry.json)

The original doll and R3 section measurements are inputs. Painted expressions and contact maps are unchanged. These diagnostic strokes illustrate volumes only. They must never be used as painted source assets.

- **Orientation.** Retained the orthographic pivot (598, 340) and XYZ rotation −9°, −42°, +6°. Chin projects near (423, 679) and visible ear near (762, 364). The section centers trace the anterior midline. The inferred depths remain uncertain from one drawing.
- **Eyes.** In local right, down, anterior coordinates, globe centers are (±106, 78, 145), radii 88. Both rays end at T (−60, 120, 3000). The teal iris boundaries are circular sections normal to those rays. Outer lid extent is shorter on the far side to keep the arc visible. Each brow follows its own socket. The far iris occupies more of its opening, so judge apparent fixation independently of the ray test.
- **Nose and arch.** Bridge, tip and paired wings share the head transform. Teeth follow a radius of 148 around depth 122. Both lip envelopes use the same angular samples with additional central relief. At native size the far corner, lip center and near corner project to approximately (370,550), (412,550), (501,536). The lower limit changes while corners remain fixed. This isolates curvature without simulating jaw motion.
- **Effort and failures.** Four geometry iterations with no paint generation. The first far lid folded past the visible globe. Subsequent passes limited its sweep, widened the near opening and refined fixation. A separate render correction preserved untouched RGBA bytes after a torso equality test caught edge rounding. Time was not independently logged.
- **Status.** Awaiting independent inspection. No human decision, freeze, landmark export or Stage 04 work. Keep the failed retrospective intact. Record the new decision only after review.

From portrait-studio with Node 22+, sharp 0.35.5, pngjs and DejaVu Sans, run the following into a fresh scratch directory. The native render can vary across font engines.

```sh
out=$(mktemp -d)
node anatomy.mjs "$out"
diff assets/three-quarter/lark-stage03/geometry.json "$out/geometry.json"
node --test anatomy.test.mjs
```
