# Painted portrait production

Before every artwork request, open all three frozen Revision 11 portraits at full size in [approved-11](references/approved-11/). Attach assembled.png, plain.png and bare.png to every prompt alongside the approved nine. Preserve the painted expression and spacing. Follow [Revision 12 calibration](studies/lab-12/README.md) for registration. Never overwrite these originals.

**Release status** · The workshop demonstrates compositing. The laboratory reconstruction in revision 9 failed art review. Its face, garment and accessories are test fixtures. The approved [nine portraits](references/nine-portraits.png) determine the finish. First demonstrate one fully customizable forward bust beside an approved NPC at equal display size.

## One record per image request

1. Follow [AGENTS.md](AGENTS.md) every time, including retries. The [local Academy guide](references/PTCG-Academy-Art-Style-Guide.md) is a snapshot from feature/story-mode at 3fe6706. When the upstream guide changes, reconcile it with the approved portraits and refresh this copy before use.
2. Copy [brief.example.json](brief.example.json) to a new file for this attempt. Replace the example values with observations from this review. Identify one visible change, its anatomical landmarks, compatible parts, light, color masks, occlusion, failure to avoid and the decisive visual test. Use paths relative to this branch root. Supply the actual approved master and untrimmed base for layer work. A rejected composite can identify defects only.
3. From this directory run `node prepare-prompt.mjs path/to/brief.json`. The adjoining `.prompt.txt` combines the Academy master and exclusions with the constraints below and the specific brief. It refuses incomplete inputs and existing output names. Review the whole result and attach the referenced images. No script can certify that someone actually studied an image.
4. Keep each brief, exact submitted prompt, source images or durable IDs, generation settings when known, source rights, date, master, export path, checks and verdict together in the production record. Record any edits to the emitted prompt. Follow Academy §10 for provenance. Keep private working files outside the runtime library. Record the failed criterion and proposed fix before a retry.

## Required direction for each prompt
Build one interchangeable part at a time for a complete, featureless painted base. Fit every item to every face and pose, including turned foreshortening, shoulder angle, occlusion, and separately tintable materials. Exclude skin patches around eyes and mouths. Paint a separate view whenever a turn changes the silhouette or exposes a hidden surface. For each new outfit, hairstyle, hat, eye, brow, nose, mouth or accessory, supply matching art for every supported view, then check it on each face and in the mirror. Preserve uninterrupted straps over pocket flaps and the upright zip collar. Separate the braid tie from hair pigment.
Give every portrait a relaxed, slightly turned torso even with a forward gaze. Establish unequal shoulder heights and visible widths, then register each garment to those shoulders, neck and clavicle. Keep the fastening aligned with the torso. Mirror the entire pose together. Never restore squared shoulders on a clothing swap.
Use the approved Revision 11 top row as the benchmark. Inspect the uncovered eyes, brow arcs, nose planes and mouth corners before fitting glasses. Preserve the master’s expression, brushwork, light and anatomy across swaps.

Paint one coherent person in Sunlit Analog Adventure. Keep the approved NPC’s head scale, bust depth, silhouette, gaze, expression, ink pressure, restrained cel shadows, paper texture and warm upper-left light. Study the full square first. Preserve the distance from ear to shoulder and the space between jaw and collar. Inspect at equal pupil spacing separately. A tight face crop can hide a missing neck.

Design Boy and Girl as separately painted anatomical bases. For each record scalp, jaw corners, chin width and curvature, ear roots, nose bridge height and projection, neck length and girth, clavicle plane, shoulder span, slope and torso depth. Follow the individual references. Avoid assuming a single proportion for either group. Keep hair, clothes and accessories freely selectable where compatible. A label, lashes, tint or scale change cannot supply a different skeleton.

For the laboratory portrait use the lower-left original, number 7. Preserve the softly rounded chin base, attentive uneven brow arcs, clear nose plane, quiet short smile with a subtle lifted end, wire frames, swept undercut and delicate hoops. On the exposed ear include the small separate piercings along the rim and above the hoop. Leave clear space below the ear. Rest the rear plum collar at mid-neck and open the shirt and lapels across the clavicles. Reject the pointed chin, uniform brow wedges, generic smile, heavy paired rings and ear-height coat in revision 9. Other characters follow their own approved design.

Paint the requested pose directly. Preserve attachment points and overlapping shadows. For a part, isolate only that component on the registered transparent square. For a master, show the full head, neck, shoulders and upper chest. Judge the result beside the approved NPC with and without styling, at full size and in a small circular crop.

## From painting to interchangeable parts

1. Paint the complete bust first. Establish the bare anatomical drawing beneath it. Record the landmarks above plus pupils, brow peaks, mouth seam and corners, nostril plane, each piercing, temples, hat band and collar edges in 1024 × 1024 coordinates from the upper left. Trace contours on a review overlay, never in exported art. Freeze this calibration per base and pose.
2. Separate and paint through occluded regions so removing bangs, earrings, glasses or headwear reveals finished skin and hair. Temporarily stack the exported layers over the original and toggle at 100%. Redraw any moving contour or displaced feature. Never force a mismatched asset into place by stretching a finished face.
3. Preserve these authoring layers. The workshop currently combines some of them. Export to the actual renderer keys below. Split near and far pieces at real overlaps and check the draw order in `studio.template.html`.

| Order | Painted material | Current export |
|---|---|---|
| 01–03 | Scene, rear hair, shoulders and garment | backgrounds, hair-back, clothing |
| 04–05 | Neck, ears, head, skin shading | faces with intrinsic light baked in |
| 06–09 | Eyes and lashes, brows, nose, mouth | eyes, eyebrows, noses, mouths |
| 10–12 | Jewelry, fringe, glasses | earrings, hair-front, glasses. The current studio draws glasses beneath the fringe. Verify the rims and temples separately. |
| 13–14 | Hat, final glints and surface texture | headwear with fitted lining. Keep finishing marks on the parts that own them. |

4. Keep removable cast shadows with their source. Preserve separate pigment masks for skin including arms, hair including brows, iris, frames, hat and primary/secondary cloth. Protect ink, metal, eye whites, highlights, reflected light and grain. The current tint functions use source colors. Test their exact response. If a design needs new masks, stacking or anchor logic, implement and test those consumers before registering it.
5. Export lossless masters separately. Deliver 1024 × 1024 WebP with true alpha for parts and opaque full-frame scenes. Retain empty margins. Add stable, case-sensitive names under `layers` in `avatars/manifest.json` with paths relative to `avatars/`, e.g. `poses/forward/mouths/quiet.webp`. Keep existing keys and order. The current build embeds one pose and treats each layer value as a path. Keep compatibility records outside that map. Adding a directory alone cannot enable a pose.
6. For each part record ID, base, face, pose, compatible variants, anchors, masks, channel names, draw order, overlaps and mirror exceptions. Before a multi-pose release implement manifest lookups for those records, hide unsupported pairings and retain saved choices by stable ID. Never silently substitute a forward part. Store selections, base, pose and mirror flag with the account. Render 1024 for editing, 512 for versus, 256 for tournaments and 96 for gameplay. This is the integration target. The standalone workshop currently exports a 1024 PNG.

## Orientation contract

Use **six** painted masters. Forward and upward give two centered poses. Three-quarter, three-quarter-upward, backward and backward-upward each give a left and right view, for ten orientations. Draw the far eye, nose projection, jaw underside, nape, shoulder overlap and hidden ear for each master. No rotation or skew of forward parts.

Apply the requested side and Mirror image once each, combining them by exclusive OR. Flip the assembled subject including clothing and jewelry. Leave the scene, lettering and UI fixed. Mirroring a centered pose reverses asymmetry without creating an extra pose. Check direction of light against the scene and flag directional emblems, writing or identity marks needing dedicated alternate art. Verify that two flips recover the original. The offline workshop has forward artwork only.

## Acceptance decision

Run `node build.mjs`, `node check.mjs`, `node review.mjs` and `node lab.mjs`. Use Chromium and Playwright, plus ImageMagick for the lab sheet. These scripts cover existing fixtures. Add a candidate preset and render it through the same compositor. Follow [all fitting checks](FIT-CHECKS.md) on both anatomical bases where supported. Mark unpainted or untested combinations explicitly.

Save the full NPC and rendered bust at equal scale, the aligned facial comparison, the bare face, accessory toggles, mirror pair, contrasting palettes, circular thumbnails and a versus mockup. Compare in color and grayscale. Ask a reviewer to describe the expression before disclosing the intended emotion.

Record each Academy §10 score with a visible reason. Require at least 14/16, no zero, and full marks on identity, technical output, provenance and in-game readability. **Reject regardless of total** for mismatched anatomy, expression, missing identifying details, implausible clothing, broken layering, inconsistent light, or a different visual style beside the NPC. Missing evidence stays pending. Distinguish mechanical checks, visual review and explicit user approval. Only the last permits expansion.

## Shared wardrobe requirement

Start every face with a complete painted scalp, ears, jaw and neck. Inspect it without hair, eyes, eyebrows, glasses, nose or mouth. Keep the original master for comparison. Register every new style on every supported face, shoulder angle and turn before offering it. Paint the far-side perspective, hairline, cuff and neckline for the pose. Use a reflected counterpart only where the design permits it. No missing options, borrowed mouth cutouts, painted-in skin rectangles or unsupported silent substitutions. A new item requires an explicit fit and mirrored render for every profile, including Laboratory.

Keep short nape hair separate from the front sweep. Split the long Woodland braid at the shoulder so it crosses the clothing, with an independent tie pigment. Trace skin independently of all hair, cloth, eye whites, metal, tooth bands and tongue. Verify the ranger straps pass continuously over both pockets and the quarter zip has an upright collar on both sides.

## Foundation decision

For every pose follow [Stage C](production/UNDERPAINTING.md) and the [Woodland example](studies/22C/README.md). Share catalog names and calibrated colors only. Every category requires artwork painted for that pose. The separate foundation decision precedes interchangeable artwork.
