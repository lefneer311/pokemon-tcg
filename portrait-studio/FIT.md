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


## Native batch

Use Node, ImageMagick 6 and Python 3.12. On Linux with Krita 5.2.9, its Python plugin, PyQt5, Xvfb, xauth and dbus-run-session installed, run from the repository root with a fresh output path each time.

```sh
python3 -m venv /tmp/portrait-env
/tmp/portrait-env/bin/pip install -r portrait-studio/tools/requirements.txt
export STUDIO_PYTHON=/tmp/portrait-env/bin/python
node portrait-studio/batch.mjs /tmp/mira-quick
node portrait-studio/batch.mjs /tmp/mira-krita --krita
```

The quick pass exports nine registered BGRA planes. The full pass creates a separate temporary Krita profile and virtual display, installs the batch plugin there, saves Mira.kra and reopens it. It verifies layer order and compares each exported plane byte for byte, including alpha. Run the plugin only through the launcher. It exits its dedicated process after closing the document. The desktop profile is untouched.

Both paths reassemble shirt.png, vest.png, coat-shirt.png and coat-vest.png with and without the head over the same one-piece skin through ImageMagick and compare decoded RGBA against the registry. OpenCV writes fit.json with connected knit regions, pixels outside shirt support, collar changes, changes outside knit coverage and distances from sampled shirt shoulder edges to the knit. Require a single knit region of at least 16 pixels, no leaks and contacts within two pixels. A negative control removes near contact in memory. The sampled spans and four collar probes apply to this cut only. Inspect collar edges, sleeve volume and button overlap by eye.

The KRA is a review copy with nine locked paint layers. Visibility masks are applied to alpha on export. The reversible sources remain the registered PNGs and Node mask code. Toggle 5-vest independently. Toggle -1-lining and 6-coat together. Toggle 7-head separately. Hide 2-skin to verify no second neck or shadow remains. Do not resave this file over an input. The four registered headed PNGs are authoritative for compositing because application previews can round differently. Keep temporary batch artifacts outside the studio. For another garment, add its registered native plane and contact profile before running a new batch.

## V-neck alignment

For each cut, measure the actual button center and trace the placket direction on the registered shirt. Inspect the opening on multiple rows, including the closure below the button. Follow the far sleeve seam all the way to the crop. Verify there is no strip of shirt body outside the armhole and that the sleeve is still visible. See vest-fit.mjs for Mira's samples. The tests use the rejected knit only as a negative fixture. Compare the new review at full size before granting approval.

### Continuous skin

Use one native raster for the entire exposed neck, chin shadow, collarbones and upper chest. Complete the surface behind both jaw corners and the shirt opening. The only editable boundary is the occlusion mask. If a surface misses the join, replace the whole unapproved painting. Do not splice skin, layer color fixes, flatten rejected parts or add outfit-specific shading. Test the source RGB under every nonzero skin pixel, including hidden areas. Verify neck coverage and garment depth with the head on and off before presenting all four outfits.
