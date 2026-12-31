# Woodland 21 · master painting review

[Laboratory and Woodland at equal canvas size](benchmark.png) · [512, 256 and circular 96 px](sizes.png) · [Offline workshop](../../previews/woodland-21.html) · [Stress examples](stress.png)

The decision at this stage is whether to keep the **right-hand original painting** as the reference for Woodland's anatomy, expression, light and clothing. The left portrait is the frozen laboratory control. No change to either master, no new image generation and no production approval.

## Visual assessment of the original only

| Criterion | Score | Observation |
|---|---:|---|
| Anatomy | 19/20 | The near eye is wider, the far eye foreshortened. The shoulder heights and collar opening follow the turn. The far cheek is quite narrow. |
| Expression | 15/15 | Gaze, cheek freckles, rising corners, tongue and uneven lip contour retain a single expression. |
| Painted linework | 14/15 | Tapered contours match the control. Small flyaways lose contrast over the leaves. |
| Light | 15/15 | Warm upper-left hair planes, cool shade below the jaw and preserved paper grain. |
| Integration | 15/15 | No change between the complete original and default stack in the canvas comparison. |
| Hair and clothing | 10/10 | Braid overlaps the right shoulder, wrap and pocket. The collar clears the ear. |
| Reference fidelity | 10/10 | The laboratory portrait's ink weight, restrained highlights and textured fabric carry through without copying its pose. |

Internal master assessment 98/100. Academy style, palette, identity, composition, technical output and provenance each retain the [original assessment](../../trainers/woodland/validation/review.md). The offline circular crop preserves gaze and expression. Actual game readability and the complete customization QA remain pending. No final Academy score or release decision.

## Workshop evidence

The renderer now treats captured pigment at facial edges separately from iris and brow ink. Skin and hair use a shared brightness measure across channels. The Coast layer has its own neck opening and uses a grain sample from the underlying neck. These are study-specific fitting rules. They do not create the missing catalog plates.

Stress sheet, clockwise from top left: indigo and dark skin with cyan wrap, Coast collar, mirrored Crop with Gentle and Brass, and warm skin with violet hair. AV-011 through AV-013 compare Revision 20 with this render. The ear sample changed from 210 differing channels to zero. At the near brow the red channel changed from 223 to 83 and at the shirt opening from 34 to 249. The default canvas is unchanged. Fine edge specks at high contrast and the cut of the alternate collar still warrant inspection. Alternate outfits and borrowed hairstyles have no artistic sign-off.

Run from the repository root with the [quality dependencies](../../quality/README.md).

    node studies/21/build.cjs
    node studies/21/check.cjs
    node quality/package-test.mjs
    node quality/regression.mjs && node quality/report.cjs
    node .agents/skills/avatar-review/check.mjs review woodland

The last command is expected to block. Master approval, the frame mask, production registration for 50 catalog choices and final reviews are outstanding. Preview selections and deliberate removals in the pairwise sheet are diagnostics. They are not production entries.
