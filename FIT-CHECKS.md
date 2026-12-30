# Portrait fitting checklist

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
| Field | Both arms visible and tinted like the face, including highlights and shadow. On Broad and Round keep the jaw clear above the standing collar. Preserve the shoulder straps and armholes. |
| Palette | Check light, deep, neutral and saturated colors. Change each channel separately. Skin includes nose and arms. Hair includes brows. Hat includes bow. Primary and secondary jacket panels remain independent. Watch for stray tint on teeth, whites, buckles, outlines or backgrounds. |

## 3. Repeatable release check

Use Node, Playwright and Chromium. Set CHROMIUM if the browser is outside /usr/bin/chromium.

```sh
node build.mjs
node check.mjs
node review.mjs
```

The checks sample sizes, ear anchors, collar and arm colors, jaw clearance, hat height, cap width, exposed side hair, recoloring, reset, mobile width and offline PNG export. The fixed sheet pairs one jacket with one headwear option per column. It does not cover every combination. Cross-swap the affected options separately and render each new asset on all compatible bases. Check a hat-free Heart portrait with Trail, round glasses, turquoise earrings and a bob as a control.

Save the comparison sheet, a close-up of every reported defect and the settings needed to reproduce it. Confirm that the exported PNG matches the preview and that the standalone HTML opens offline. Keep the production branch and TrueNAS mount unchanged during review.
