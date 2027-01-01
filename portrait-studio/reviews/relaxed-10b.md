# Gate 10 · Independent colors

2027-01-01 workspace clock · feature/painted-avatars · relaxed-r1 · dye-r2

[Editable custom project](../assets/front/relaxed/dye-r2/custom.json) · [Controls](../assets/front/relaxed/dye-r2/controls.png) · [Desk instructions](../AUTHORING.md#shared-material-controls)

![Linked hair, independent braid, then customized coat, iris and jewellery](../assets/front/relaxed/dye-r2/comparison.png)

## Reproduce the three views

1. [Linked](../assets/front/relaxed/dye-r2/linked.png) · Reset all, select Harbour and set crown Hair to #8D3727. The braid inherits auburn.
2. [Independent](../assets/front/relaxed/dye-r2/independent.png) · Unlink braid Hair and enter RGB 235, 175, 89. The blue coat and ribbon stay unchanged. A direct pixel comparison found 73,402 changed pixels, all inside the braid Hair selection.
3. [Custom](../assets/front/relaxed/dye-r2/custom.png) · Set linked Jewellery to #C6D7E5. Unlink chain Jewellery and set #F7AD28. Unlink eye-r Iris and set #C47B21. Set plum Coat to #185044. Save and reopen. The silver earrings, gold necklace, different iris colors and blonde braid retain their settings.

## Scope and verification

Only input is [dye-r1](relaxed-10.md) at 0a18c73. The original paint, attachment geometry and masks are preserved. Two additional optional selections derive from the source nose and mouth brightness and coverage with [Node and ImageMagick](../component-dyes.mjs). Presets leave both untouched. All 22 layers now have at least one editable material, with 33 selections across 15 groups. Skin is part of the fixed doll. Different fitted braid versions can be colored independently. Shared channels span the registered pieces, with separate overrides per piece. No new generation or change in rights.

The Chromium demonstration verified the original and Harbour against existing exports, relink against the first image, undo against the second, save and reopen against the third, and reset all against the original. All three views have identical alpha. Tests cover all 33 selections, malformed overrides, numeric bounds, stale sources, and previous palette compatibility. Studio project persistence only. Game integration and runtime readability remain pending. The prior visual scorecard remains provisional. Hold Gate 11 for artistic review.
