# Repeatable fit checks

Use one approved native template per pose and build. Keep the anatomical painting locked. Store separate named layers for skin, rear facing, sleeve, shirt front, and local visibility masks. Assign one visible owner to each contour. Decide where ownership changes before painting. Two complete outlines at a junction can pass an alpha coverage test.

## Mira shirt gate

Run all README checks. Inspect the unscaled image and these native crops on dark and pale mattes. Toggle each depth owner. The origin is the upper left, and right means viewer right.

| Crop (ImageMagick geometry) | Visual check | Automated check in fit.mjs |
|---|---|---|
| 165x100+700+650 | No rear lip or colored fringe outside the neck before collar contact | Compare alpha with the torso through row 734 |
| 200x225+675+720 | Follow the neck into the trapezius. The facing sits behind the skin. Check the turn for a dark slit, a sudden step or a missing ink edge | Follow the actual skin contour. Compare inside pixels to skin with allowance for translucency and sample facing pigment outside |
| 240x335+900+919 | Trace one sleeve from shoulder to crop. Look for an internal parallel outline, a second cap or repeated fabric folds | Match the outer band to the far sleeve, including RGB. Check the silhouette separately |

Keep the shoulder cap and the turn below the sampled band in manual review. Check on/off reconstruction and verify unchanged pixels away from the edited regions. A closed gap does not establish anatomy or drape. Run the rejected render only as a negative test fixture. Never feed it into generation.

## Scaling to a catalog

1. Create a locked master per approved pose. Use [Krita transparency masks](https://docs.krita.org/en/reference_manual/layers_and_masks/transparency_masks.html) or equivalent for reversible visibility. Use [Krita's Python API](https://api.kde.org/krita/html/index.html) for local batch export of named groups in the full document bounds. Check RGBA order and color profile with a round trip before exporting a collection. Keep editable originals. Avoid a new generation call for each seam.
2. Export reference skin, visible edge owners, and protected regions once. Reuse those masks and layer names for garments sharing a cut. A new cut gets a reviewed contact profile. For new colors reuse geometry, and calibrate material checks against the new approved swatch. Mira's red-channel minimum is specific to this ivory facing and light. Never reuse it as a skin detector.
3. Use the local Node function inspectFit(view, torso, sleeve, profile) with straight 8-bit RGBA buffers. Cache the decoded torso per pose. Pass each matching sleeve source and compare the generated view before saving. Collect the returned first failing coordinates per issue for an exception sheet. Test one known bad and one reviewed good case per profile. Test each item alone and with each directly overlapping neighbor. Include maximum overlap and any interaction involving three depth owners.
4. [ImageMagick](https://imagemagick.org/script/command-line-options.php) already handles offline compositing and crops. Example from the repository root for inspection only

       convert portrait-studio/assets/front/mira/fixed/review-02.png -crop 240x335+900+919 +repage -background '#243344' -alpha remove /tmp/mira-arm.png

   For irregular outlines, [OpenCV connected components and distance transforms](https://docs.opencv.org/4.x/d7/d1b/group__imgproc__misc.html) can measure gaps and distances to approved boundaries. Use [contour analysis](https://docs.opencv.org/4.x/d3/dc0/group__imgproc__shape.html) for silhouette checks. Keep masks in the original grid. Never use alignment or warping to reduce the measured error.

Krita and OpenCV are optional workflow references. No hosted API or new dependency is required. Batch checks flag defects for review. They cannot approve a new design or recognize every duplicated anatomical feature.
