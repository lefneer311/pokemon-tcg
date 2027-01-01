# Lark · Expression and finishing study

**Independent decision pending.** For an uninformed assessment open the local [blind review](../AUTHORING.md#expression-and-finishing-study) before reading this record. The producer knows the versions. No outside review or live deployment has occurred.

## Matched native comparisons

Each half of the following sheets retains all 1254 × 1254 pixels.

- [Original and revised harbour portrait](../assets/three-quarter/lark-r2/comparison.png)
- [Laugh and Smile](../assets/three-quarter/lark-r2/expressions.png)
- [Revised geometry without finishing and with both effects](../assets/three-quarter/lark-r2/finish.png)

Inspect individually at native resolution.

| Study | Evidence |
|---|---|
| Expression | [Laugh](../assets/three-quarter/lark-r2/harbour.png) · [Smile](../assets/three-quarter/lark-r2/smile.png) · [Without glasses](../assets/three-quarter/lark-r2/knit.png) |
| Facial fitting | [Facial map](../assets/three-quarter/lark-r2/map.png) · [Laugh grid](../assets/three-quarter/lark-r2/laugh-grid.png) · [Smile grid](../assets/three-quarter/lark-r2/smile-grid.png) |
| Light and surface | [Neither effect](../assets/three-quarter/lark-r2/face-only.png) · [Materials alone](../assets/three-quarter/lark-r2/no-shadow.png) · [Both](../assets/three-quarter/lark-r2/harbour.png) |
| Layer fit | [Transparent](../assets/three-quarter/lark-r2/full.png) · [Uncovered binding](../assets/three-quarter/lark-r2/binding.png) |
| Player | [Controls](../assets/three-quarter/lark-r2/player.png) · [Mockups](../assets/three-quarter/lark-r2/sizes.png) · [Restorable choices](../assets/three-quarter/lark-r2/choices.json) |

## Internal review after rendering

Source 1b16d5d, feature/painted-avatars, 2027-01-01 workspace UTC. Lark R1 remains the development specimen. The studio player owns this reversible revision. Its source doll, registration and wardrobe are unchanged. The study uses the existing light and coat braid fits, then bends the free length around the tie. The loose ends now continue below the crop. The coat pose first stretched the glasses past the ear. Separating the two rims and temple corrected the endpoint. The far earring is masked behind the cheek but its hidden attachment remains inferred.

The cyan curves are projected lid targets, not a segmentation of the ink. Gold marks pupils, brow and cheek zones and mouth bounds. Smile opens the lids, lowers the brows and reduces cheek lift relative to Laugh. The new painted iris is integrated in each eye. Eye deformation moves the entire eye about the projected pupil. This is a two-state facial rig, without independent gaze direction or a jaw simulation. The grid rows are Small, Medium, Large. Columns are Lowered, Natural, Raised, High. Inspect the far lens and lash clearance in the bottom right particularly closely.

On the matched harbour portrait the expression change affected 31,182 RGB pixels. All changes fell inside x 320–642, y 291–645. Contact shadow and material switches changed no pixel outside the nonzero subject alpha. The material pass adjusts local contrast, warmth, saturation and deterministic paper variation on selected pieces. The strongest absolute channel change in the materials-only comparison was 24 of 255. This is a limited correction. Thin jewelry and the highly lit copper curl still differ in finish from the face. The narrow forehead clearance remains unchanged.

Provisional producer assessment under Academy §10, separate from the independent judgment. Style 1 for remaining fine metallic detail, light 2 for shared direction, identity 2 for a consistent character, composition 1 for the crown crop, technical 2 for native exports and reversible states, readability 1 for delicate frames at small mockup sizes, provenance 2 for retained inputs and visual QA 1 for the inferred earring and extreme eye fit. These estimates do not grant approval. Live game readability remains unverified.

## Provenance and reproduction

One ImageGen request with transparent background used [Lark's existing sheet](../assets/three-quarter/lark/face-source.png) as the only image reference. [New sheet](../assets/three-quarter/lark-r2/face.png) supplies the eyes and closed mouth. Original brows and open mouth remain in use. No seed or model version was exposed. This is commissioned original game artwork subject to the generation terms. Exact request follows.

> New alternate expression sheet for this original character. Square transparent background isolated hand painted facial decals ONLY, same warm hand-inked textured watercolor cel animation style, same three-quarter looking toward viewer LEFT, young adult woman. Replace eyes with anatomically convincing graceful almond shaped eyes, more mature, both eyes focused at same point looking left, elegant curved lower lids with tapered corners, green round irises and soft reflected light, delicate dark upper lashes. The eye on left of image is foreshortened (2/3 width) and slightly lower. Warm dark fine linework, eyelid creases. Top row two separated chestnut tapered brows. Second row two complete OPEN eyes including whites with no skin surrounding. Bottom row ONLY a single CLOSED mouth with a subtle warm asymmetric confident smile curling upward on right, warm dark brown smile line with small soft terracotta lower lip shadow. NO open mouth, NO teeth. No nose, no head, no skin or face outline, no text, no other elements. Wide clear transparent gaps between components for cutting.

Chromium rendered the native transparent subject, two registered scenes, maps and grids with the same player compositor. The paired PNGs were joined without resampling using pngjs. The versioned player state selects R2 without migrating prior saves. No Krita master was rewritten. Source IDs and digests are in assets.json. For review rerun the README checks. Browser coverage includes the effect switches, expression round trip, restored study file, and an explicitly synthetic blind-review submission. Do not count that submission as a human review.
