# Fitting to one locked doll

Record doll ID, revision, source digest, native width and height, light, view and near side. Coordinates are native pixels from top left, x right, y down. Angles increase clockwise. Keep zoom independent of registration. Never import another doll's masks or translate, rotate, stretch or replace the doll.

## Map after anatomy approval

- Face axis, crown, temples, hairline, scalp overlap bands, jaw and chin.
- Near and far eye corners, pupils, brow arcs, nose bridge, tip, mouth corners and ear piercings.
- Neck edges and base, clavicles, sternum, garment centerline, shoulder points, sleeve and collar contours.
- Hair roots, nape, extension sockets, gravity, eyewear temples and accessory anchors.

Use named points and ordered curves. Record protected regions and depth changes. Review the map with guides off and on. Mark occluded contacts explicitly.

## Draft to fitted asset

Keep a design ID distinct from a doll-specific fit ID. Save each draft source, local pivot, target point, angle, scale, depth, masks and any deformation controls. Place two corresponding landmarks to estimate rotation and uniform scale. Inspect other contacts independently. Adjust axis scales or pin a local mesh in Krita for perspective. Finish hidden edges and repaint distorted details on the draft. Do not resample a previous export. Bake once into transparent native bounds. Verify reversible masks and on/off restoration. After approval preserve the registered export and recipe, and create a new draft for changes.

## Scaling to a catalog

1. Create a locked master per approved pose. Use [Krita transparency masks](https://docs.krita.org/en/reference_manual/layers_and_masks/transparency_masks.html) or equivalent for reversible visibility. Use [Krita's Python API](https://api.kde.org/krita/html/index.html) for local batch export of named groups in the full document bounds. Check RGBA order and color profile with a round trip before exporting a collection. Keep editable originals. Avoid a new generation call for each seam.
2. Export reference skin, visible edge owners, and protected regions once. Reuse those masks and layer names for garments sharing a cut. A new cut gets a reviewed contact profile. For new colors reuse geometry, and calibrate material checks against the new approved swatch. Mira's red-channel minimum is specific to this ivory facing and light. Never reuse it as a skin detector.
3. Use the local Node function inspectFit(view, torso, sleeve, profile) with straight 8-bit RGBA buffers. Cache the decoded torso per pose. Pass each matching sleeve source and compare the generated view before saving. Collect the returned first failing coordinates per issue for an exception sheet. Test one known bad and one reviewed good case per profile. Test each item alone and with each directly overlapping neighbor. Include maximum overlap and any interaction involving three depth owners.
4. [ImageMagick](https://imagemagick.org/script/command-line-options.php) already handles offline compositing and crops. Example from the repository root for inspection only

       convert "$INPUT" -crop "$REGION" +repage -background '#243344' -alpha remove /tmp/contact.png

   For irregular outlines, [OpenCV connected components and distance transforms](https://docs.opencv.org/4.x/d7/d1b/group__imgproc__misc.html) can measure gaps and distances to approved boundaries. Use [contour analysis](https://docs.opencv.org/4.x/d3/dc0/group__imgproc__shape.html) for silhouette checks. Keep masks in the original grid. Never use alignment or warping to reduce the measured error.


## Historical utilities

The existing batch.mjs, tools/krita_export.py and tools/inspect_fit.py job format is specific to the retired Mira experiments. Do not run it as the new doll pipeline. Review the old cut-specific checks as examples only. New contact profiles must be measured against their own doll.

## Collar ownership

Keep the complete knit in the isolated export. A shirt-specific neckline stencil belongs in the reversible cut slot, with `whenApproved` set to the exact underlying approval SHA-256. Only the visible matching revision activates it. In isolation or against an unrelated shirt the full garment must render. Keep the stencil opaque grayscale RGBA in native bounds with the garment fit baked at identity. Apply material changes independently. Check coverage under both collar tips without the shirt, check collar visibility with it and replay all stacks in reverse. Review each new pairing before offering it. Do not assume a new collar shares an existing cut.

## Hair and accessories resting on the body

Trace the route on the uncovered pose first. Mark the attachment, the
turn around the neck, the trapezius slope, the clavicle crossing, the chest
contact and the first unsupported length. Use existing landmarks as
references. Save intermediate guide points locally with the component,
without changing the doll map.

- Draw the centre line and both edges through each contact. Check where
  weight presses the piece against the body, where a gap has a reason to
  exist and where the free end can hang under gravity. A fixed socket and
  vertical drop alone cannot describe a braid carried over a shoulder.
- Preserve the hidden root. Turn the weave progressively around the form.
  Rotate cross sections, fastening and loose ends with the local tangent.
  Check for stretched links, abrupt kinks and a pasted-on attachment.
  Keep the constriction and flare readable with decoration removed.
- Inspect the full silhouette on the doll, shirt, vest and coat separately.
  Thick collars may require another fitted route or depth split. Do not move
  the body or wardrobe to make room. Inspect contact shadows on light and
  dark cloth and transparent edges. Keep shadows removable with their item.
- Supply a same-scale comparison with the previous fit and views without
  jewellery, bows and outerwear. Test the actual painted edges at contact
  heights and on each side of the turn. Choose measurements for this pose
  individually. Passing them does not establish natural weight or motion.

For the relaxed doll see the [proposed shoulder support study](reviews/relaxed-support.md). Keep surface guides separate from garment contacts and hair control points.
