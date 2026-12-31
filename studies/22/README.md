# Woodland 22 · registration in progress

[Fit comparison](fit.webp) · [Offline workshop](../../previews/woodland-22.html)

Download the HTML and open it locally. Trail restores the approved appearance. Optics shows dyed Brass. Use Show landmarks and Mirror trainer to inspect the pose, then Facial calibration → frames to move or hide the frame. Offsets follow the subject before mirroring. Presets reset offsets. Guides never enter the PNG.

## A through E

Revision 21 remains the master. Use its recorded approval, anatomical points, uncovered painting, stack and exact reconstruction. Keep the laboratory control and original reference files frozen.

## F

The first 14 registrations use the existing Woodland and kit paintings at their studio placements. No new painting was generated. Original eyes and brows occupy the catalog defaults Gentle and Arched. The workshop also retains older experimental variants labeled Gentle and Arched. Those trials have no separate catalog registrations. The frame mask uses alpha from the fitted frame. Arm occlusion depends on hairstyle.

Rebuild from the repository root with Chromium, Playwright and ImageMagick installed.

```sh
node studies/22/build.cjs
node studies/22/register.cjs previews/woodland-22.html --check
node studies/22/proof.cjs
node quality/regression.mjs
node quality/report.cjs
node .agents/skills/avatar-review/check.mjs review woodland
```

Omitting --check writes the candidate plates, mask and registration index. Extend the index in register.cjs before regenerating. Check reports/matrix.json for gaps. The final command must block until coverage is complete.

Next separate Part and Braid at the scalp, neck and shoulder. Preserve behind-head and over-coat depth, independent wrap pigment and the exact default. Validate with each layer removed and with both orientations before registering. Continue the remaining options under the artwork skills. No production promotion or artistic acceptance of variants.
