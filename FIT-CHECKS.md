# Portrait fitting checklist

Start with [the component painting guide](PAINTING.md). Match the expression, mark making, lighting and material treatment against the nine reference portraits before signing off on fit. Include the laboratory comparison and the bare-face expression check.

Use this review for every new asset, change to placement, palette or pose. The current measurements apply to the 1024 × 1024 forward canvas. Record new landmarks for other poses. Keep a copy of the last approved portrait and change one option at a time.

## 1. Prepare a registered layer

- Preserve the full transparent canvas and origin. Inspect alpha edges on black, white and a busy scene. Remove stray pixels, opaque rectangles, halos and clipped strokes.
- Match the fine warm ink, paper texture, upper-left sunlight, highlights and decisive cooler shadow shapes in the art guide. Preserve convincing facial anatomy and recognizable silhouettes at small size.
- Start with a bald, bare face. Record the scalp apex, temple widths, lobes, eye line, bridge, mouth, jawline and neck sides separately for each face. Keep the shadow and neck aligned with the chin. Do not scale a flattened portrait to fit a new item.
- Keep the asset path stable, register new choices in avatars/manifest.json and update fit tables, masks, color channels and tests. Add a new choice only when the silhouette changes. Use the palette for color variants.

## 2. Inspect fit and occlusion

Test Angular, Broad, Heart and Round. Inspect at 1024 px and at 512, 256 and 96 px. Toggle the item off and on while keeping everything else fixed. Compare both sides, including the less visible side under the hair.

| Area | Acceptance checks |
|---|---|
| Face | Eyebrows, eyes, nose and mouth follow each face. Check open and narrow eyes, a laugh and a closed smile. Preserve catchlights, clear expression and space between features. |
| Hair | Test no hair, front only, rear only and both. Cycle all fringes with Bob and Waves. Use one pigment for front and back, with matching midtones across the join. Preserve ink and highlights. Look for orange patches, color steps and cropped curls. |
| Hats | Overlay against the bald skull. Target about 27–34 px above the scalp including the top button. Check that the cap hugs the skull, has no shelf at the temples and curves down at the bill. Check the beret band and knit cuff independently. Avoid floating crowns, exposed scalp through the fabric, daylight at the corners and a dark horizontal underside. |
| Hair under hats | Compare every hat with and without hair. No locks above or beside the crown. Hair emerges only under the curved rim, including at both ends, and falls naturally below it. Inspect Breeze, Ringlets and the longest rear hair. The bow sits over the hairstyle and leaves its volume intact. |
| Glasses | Check Round, Oval, Reader and Wing with short and long noses. Keep rims below the brows, eyes centered, bridge seated, hinges near the temples. No folded arms inside lenses. Retain transparency and highlights when changing frame color. |
| Earrings | Check both studs are on the lobes for every face. Check Gold, Star and Turquoise with long hair and raised collars. Pendants hang freely and do not attach to the cheeks or float. |
| Trail | Inspect each jaw corner, particularly Angular and Broad. Preserve both inked seams, drawstrings and trim. The neck must not cover the near collar or end in a straight cut. |
| Varsity | Tall close-fitting ribbing just beneath the jaw. No jaw clipping, flattened stripes, black wedge above the shirt or disconnected shoulders. Check narrow and wide necks. |
| Summit | Check Broad and Round at both jaw corners, especially the right edge under the earring. Keep the full jaw and neck outline until the red inner seam overlaps it. No horizontal step, missing skin or sharp notch. Keep the hood and cords intact. |
| Broad with Summit | Inspect both inner hood seams below the jaw down to the shirt V, just above the drawstring eyelets. Follow each ink line from the neck into the red lining. Reject skin wedges over the fabric, abrupt steps, exposed dark triangles, broken trim or a clipped jaw. Toggle pale and deep skin against a contrasting secondary jacket color. Only the intended side of each edge should change. Compare Round separately and keep its mask independent. |
| Field | Both arms visible and tinted like the face, including highlights and shadow. On Broad and Round keep the jaw clear above the standing collar. Preserve the shoulder straps and armholes. |
| Palette | Check light, deep, neutral and saturated colors. Change each channel separately. Skin includes nose and arms. Hair includes brows. Hat includes bow. Primary and secondary jacket panels remain independent. Watch for stray tint on teeth, whites, buckles, outlines or backgrounds. |

## 3. Repeatable release check

Use Node, Playwright and Chromium. Set CHROMIUM if the browser is outside /usr/bin/chromium.

```sh
node build.mjs
node check.mjs
node review.mjs
node lab.mjs
```

Inspect [the full-resolution Broad and Summit detail](previews/broad-summit.png) generated by the review script. Reproduce it with the second row, third column of the fixed sheet. At 1024 px inspect both sides between rows 730 and 760. The automated checks sample both sides of each seam at ten-pixel intervals. Recalibrate these locations from the artwork if a future pose changes the seam positions.

The checks sample sizes, ear anchors, collar and arm colors, jaw clearance, hat height, cap width, exposed side hair, recoloring, reset, mobile width and offline PNG export. The fixed sheet pairs one jacket with one headwear option per column. It does not cover every combination. Cross-swap the affected options separately and render each new asset on all compatible bases. Check a hat-free Heart portrait with Trail, round glasses, turquoise earrings and a bob as a control.

Save the comparison sheet, a close-up of every reported defect and the settings needed to reproduce it. Confirm that the exported PNG matches the preview and that the standalone HTML opens offline. Keep the production branch and TrueNAS mount unchanged during review.

### Laboratory portrait

- Run `node lab.mjs` and inspect comparison.png and fitting.png in previews. Follow the top arc of each Wire lens under the brow. Reject even a small flat cut from the layer crop. Check the hoops at both ends for the same defect.
- Trace Scholar from the jaw to the shirt opening on all four faces. Reject a triangular gap of coat lining under the neck or a strip of scenery inside either shoulder at the bottom edge. Switch scenes to catch transparent strips.
- Hide fringe, earrings and glasses. Compare the mouth height and tilt, gaze and nose shadow with portrait 7 at equal pupil spacing. Review again with the accessories restored.

## 4. Mandatory visual comparison on every attempt

Read [the production and scoring requirements](PRODUCTION.md) before prompting. Never approve on the seam tests alone. Use the [rejected study](references/rejected-v9.png) to rehearse this inspection. The original at left is the only approved panel.

- [ ] At the same whole-square scale mark ear bottoms, jaw corners, chin, nape, clavicles and shoulder tips. Compare neck length and thickness, shoulder width and slope, torso depth and visible chest. Inspect Boy and Girl independently against their own master. Toggle hair and clothes off to reveal the drawing underneath.
- [ ] For Scholar draw a horizontal guide through the bottom of each ear. The back collar must clear both ears, resting around the middle of the exposed neck. Follow the open lapels down across the clavicles. Fail for a shirt closing directly beneath the chin, missing chest or an ear-height coat even if every seam is clean. Preserve the intentional tall Varsity cut separately.
- [ ] Align the pupils and compare jaw width halfway from mouth to chin, the radius at the bottom of the chin, bridge projection and nose shadow. Reject a pinched V where 7 has a soft arc.
- [ ] Trace each brow from inner start to peak to taper. Check the lid gap and slight asymmetry. Compare smile height, length, weight, corner lift and shadow with 7, first bare and then styled. Reject a change in expression even when measurements pass.
- [ ] Enlarge both ears. Check the thin hoop through each lobe, plus the individual smaller piercings on the exposed ear rim and near the lobe. Toggle all jewelry off. No metal marks may remain. Repeat with the swept fringe, then mirror and check sides.
- [ ] Mirror the subject against a fixed asymmetric background. Check the far eye, earring count, glasses, part, cast shadows, arms and rear shoulder. Compare preview and saved PNG. Toggle twice. Check saved game orientation after reopening wherever the renderer is implemented.
- [ ] Record pass, fail or pending with evidence for every row. Stop batch production on any failure or pending approval.

## 5. Full figure transparency

Inspect solid hair and clothing on bright and dark backgrounds. Near-opaque pixels inside a painted mass can admit scenery even when the outline looks correct. Sample the same interior point before and after a scene change and at its reflected coordinate after mirroring. The pixel must stay unchanged. Preserve antialiasing on the contour. Run `node study.mjs` for the laboratory master after the normal checks.

## 6. Laboratory layer extraction

- Rebuild with `node separate.mjs` after trace or underpainting changes. Then run the regular checks and `node assembled.mjs`. Require zero differing RGBA pixels between the master and the default assembly. Compare with the master file on disk too. Confirm no master image is used to draw the editable mode.
- A match alone misses artifacts under removable parts. Inspect the hinge at the left temple, the upper left lid and brow where the fringe crosses, the exposed ear rim, and gaps in the nape behind both hoops at 100%. Remove frames, hoops, and additional piercings independently. Repeat with no hair and contrasting skin. Watch for rectangular patches, cut strokes and leftover metal.
- Check the Varsity opening separately. The deep linen V of the plum coat leaves a gap under the knit collar unless the longer neck plate is used. Check both sides and center of the ribbing down to the pale shirt. Review opposite colors and the mirror.
- Toggle reference and back with a non-default expression and palette. Confirm edits survive. Restore painting should bring back the exact master.

## Revision 12 registration gate

- Verify the immutable references with `(cd references/approved-11 && sha256sum -c SHA256SUMS)`. Run `node build.mjs && node assembled.mjs && node calibration-test.mjs` with Playwright and Chromium. Reject any changed default top-row PNG. Never regenerate the baselines to pass.
- Follow the [calibration sequence](studies/lab-12/README.md) for every new profile. Inspect each eye uncovered and through every frame, normal and mirrored. Check pupil centers, inner and outer corners, lid clearance, bridge contact, nose planes and mouth corners against the three originals. Check ear heights, jewelry, crown, jaw and collar independently.
- Save a comparison and fitting JSON for each candidate. Inspect at full size and navigation size. Resolve transform warnings and visually check clipping, seams and expression even when no warning appears.

## Revision 13 · Relaxed shoulders and expression

- Compare every garment with the unclothed pose landmarks and approved coat in both orientations. Check unequal shoulder heights and widths, collar clearance, continuous neck edges and a fastening that tracks the torso. Reject a centered, square replacement bust.
- Inspect Bold with the fringe clear and glasses off, then with Wire and mirror enabled. Check the inner gap over the bridge and each arch over its own pupil. Check Smirk against Quiet smile for distance from nose and chin, centered lower lip and a restrained corner lift.
- Keep Rounded and Fine out of all selectable libraries and random presets. The historical plates are rejected references.

## Ensemble registration

Run `node ensemble-test.mjs` after building. Toggle each feature over a contrasting scene. Reject transparent holes under a removed smile, residual brass arcs around the Academy eyes, eyebrow fragments in the curls or abrupt changes of color in shaded fabric. Compare the original and mirrored far eye. Check the visible ear independently and keep hidden lobes free of jewelry. Verify all eight layer stacks against the lossless masters. Inspect all suggested swaps at full scale before approving them.

## Full catalog gate

On each face check the empty head first. Cycle the entire catalog and compare its IDs with Laboratory. Inspect all turns with and without mirror, hat with long hair, braid over every garment, nape behind both ears, concealed far ear, both suspenders and both sides of the zipped collar. Stress skin with orange and hair with blue, then reverse. Inspect lip and eye edges, nostrils, ear lobes, hairline, neck and chest at full size. A single mismatched skin island fails the part. Change tie color independently. Keep alternate mouth samples from Revision 14 out of all selectors.

## Woodland

Compare the registered plates with the original both before and after browser decoding. Check every visible color channel and every alpha value. Keep lossless WebP decoding consistent between the reference and assembly. Inspect the exposed ear, far eyebrow, tip of the loose curl, tie, and the strap and pocket uncovered by the braid. Check for cast shadows that survive removal, clipped hair, a dangling curl under the beanie, holes through the braid on a contrasting jacket, and dye on the tongue or tooth band.

### Woodland hair registration

Run the Revision 19 fitting sheet. With Side sweep selected, cycle every brow including None, move the far brow and inspect the exposed temple against the forest. No brow tails should travel with the hair. Toggle the braid on the uncovered scalp and inspect the crown, behind the ear and down the neck. A level cut, exposed strand ending on the neck or a change in neck pigment fails. Check the same join with each fringe, Spruce, a contrasting tie and the mirror enabled.

### Woodland regression checks (Revision 20)
Before sharing a Woodland workshop revision, run the offline Chromium checks in
[studies/20](studies/20/README.md) against the candidate. Inspect the proof at 100%.
For another pose, measure its own pupils, ear root and brow clearances first.
- Switch each eye on and off with Brows set to None and then each available brow.
  Inspect lid creases separately from brow ink. Check both eyes at default calibration.
- Hide rear hair. Inspect the entire ear perimeter against transparency with each hat.
  The ear outline must stay visible with continuous hair behind it.
- Toggle glasses over every eye style. Check the far arm behind the face, pupil clearance,
  hinge continuity and temple contact with the ear. Repeat mirrored.
Record failures before adjusting placement. Keep the preceding failed example as a
negative control. Passing sample points never replaces inspection of the full silhouette.

### Woodland 21 · pigment and collar controls

Run `node studies/21/check.cjs` against a fresh workshop build. Preserve Revision 20 as the failure example. Inspect [the four stress renders](studies/21/stress.png) at native scale.

- AV-011. With skin unchanged, switch only the hair to indigo. Sample the exposed ear, then trace the entire curl, hairline and neck in both orientations. Repeat with warm hair and dark skin.
- AV-012. Darken skin without dyeing brows. Check for light seams around the original brow, lid, cheek, lip edges and jaw. Preserve sclera, enamel and tongue. Change the braid wrap independently.
- AV-013. Compare Coast with and without rear hair, especially the left shoulder, collar lining and opening down to the shirt V. The old vest must disappear. Inspect dark skin separately. A clear sample does not certify the entire contour.
- AV-014. Toggle Brass on the side sweep. Follow the arm from the hinge into the locks. The hidden end must leave the hair unchanged. Remove both hair layers to inspect contact above the ear. Repeat mirrored with contrasting frame dye.
- AV-015. Remove the sweep and toggle the original brow. Follow the exposed arch to a continuous tapered end. Check every fringe for blocked brow centers and gaps at the temple.
- AV-016. Remove only the braid. Inspect below the ear at full size for a squared cutoff, detached pixels or a neck halo. Restore it without front hair, then dye the tie alone and verify the shoulder crossing.
- AV-017. With hair, frames and brows off, inspect the full width of both Poised eyes for embedded brows. Compare with eyes off and with each brow. Preserve the lid crease. The source includes brow strokes below the standard anatomical samples.
- Remove all hair before checking a replacement collar. Inspect both neck edges, the slope from the clavicles to the shirt, and the area above the rear collar. Repeat with the braid and mirrored. Compare both extreme cloth colors with the unchanged face.
- AV-018. Pair Curls/Waves/Spruce, Wisp/Ponytail/Cap and Tousled/Waves/Artist. Mirror each, toggle the hat, and follow both contours from temple to shoulder. Reject diagonal shears, exposed scalp gaps and lost curl tips. Check bow contact separately.
- AV-019. Strip hair from Plum coat. Compare with Laboratory at native size and both skin extremes. Trace the collar behind the neck and down to the shirt. Reject flat fills, abrupt pigment changes, missing clavicle shadows and old clothing fragments. Toggle hoops and studs to check lobe and helix contact.

### Pose and depth controls

- AV-020. Compare Brass and Wire with both noses, then remove the nose. The far pad disappears behind the bridge, a short rim section is hidden and the near lens stays intact. Move and reset each control, then mirror.
- AV-021. Compare bare and curly heads under Cap. Only the bill shows an underside. Inspect the temple for exposed background at full size.
- AV-022. Set hair to #1d6ad0 and compare each opaque hair midtone with the painted braid. Toggle the tie independently. Repeat visually with red and pale dye. Never flatten the highlight or ink to force matching colors.
- AV-023. Compare the same neck patch under Coast and Varsity. Inspect the silhouette and clavicle under each shirt. Matching samples cannot establish that the collar shape is convincing.

### Stage C · garment removal

- Hide all wardrobe plates. Check the complete skull, continuous jaw shadow, neck, clavicles, actual shoulder caps, arm depth and neutral coverage. Keep clothing anchors on a separate map.
- Place the original rear collar behind the body and front fabric above it. Inspect both shoulder outlines and every opening at 200%. Verify the outfit leaves the exposed neck unchanged. Toggle it off and compare the clean render byte for byte.
- Compare three equal-scale views as specified in production/UNDERPAINTING.md. Preserve the decision against the anatomy digest before painting any interchangeable component.
- Woodland 22C second fitting. Run `node studies/22C/render.cjs`. Inspect detail.png and repeat mirrored. Check both seats including (449,621), the right lining below the neck and the outside rim. Inspect the narrow straps with the outer garment removed.
- Check the shirt against the projected sternum, shoulder slope and armhole line. Woodland's narrow.png is a negative control for the old upright neckline. Run node studies/22C/render.cjs to compare the opening just above the V and inspect the garment-free neck edges.
- Woodland 22C. Check that the sternum ends above the V and that both lower torso guides follow the annotated slopes. Test the garment tip independently with node studies/22C/render.cjs. Compare the dressed PNG and collar detail against b1de88c.

## Independent painting · AV-024 and AV-025

Historical master reconstruction checks above apply only to archived studies. Follow production/FEATURE-SEPARATION.md for editable art. Run studies/22D/README.md. On bare 22C enable hair alone. Reject eye, nose, smile or brow ghosts, highlights, altered freckles, horizontal neck seams, detached collar fragments or fabric under the tie. Repeat with jacket and mirrored. Disable hair and enable each brow alone. Require a continuous tapered tip on the near side and a seated far brow. Toggle each eye, nose and smile separately. A missing control is pending.
