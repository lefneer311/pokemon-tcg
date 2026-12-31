# Woodland 22 · pose registration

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

Omitting --check writes the candidate plates, mask and registration index. The option list comes from catalog.mjs via catalog.cjs. Check reports/matrix.json for gaps. The review command checks coverage independently of human approval.

### Hair fitting pass

[Six workshop renders](hair.webp) show Part with and without Braid, Braid alone, and three other front styles. The final panel mirrors the subject and changes both hair layers and the wrap independently.

Run `node studies/22/hair.cjs` for the Revision 21 negative control and current checks. Run `node studies/22/hair-proof.cjs` for the contact sheet. Use the HTML workshop for live comparisons. The exported PNGs document single-option coverage against the uncovered pose. Preserve the renderer's rear and foreground passes for combinations. Flattening the two hair PNGs together would lose the ear occlusion and exact master path.

The sweep uses the original occluded arch. With the sweep removed the renderer uses the painted BoldR taper for the exposed arch. The exported Arched registration shows that exposed variant. Confirm the change in brow appearance during art review. Check nape, ear, fringe, hat fit and hair pigment at native size. No variant promotion.

### Complete Woodland catalog fitting

| Inspection sheet | Contents |
| --- | --- |
| [Front and rear hair](locks.webp) | 20 combinations, alternating normal and mirrored views with caps and berets |
| [Face and jewelry](details.webp) | 18 close-ups with all eye and frame styles, including removals |
| [Clothing](coats.webp) | Every outfit with and without the braid |

Use the offline workshop above for the full 50-choice catalog. Under **Paint colors**, Hat dye is independent of the braid wrap. Ear accents and earrings can be combined on the visible ear. The eye and brow menus retain the earlier workshop experiments alongside Original. The public Gentle and Arched defaults still refer to Original.

The source paintings are existing project assets from avatars/kit and avatars/poses/forward. build.cjs lists the sources. fitting.js and editor.html register these parts specifically for the left-facing Woodland pose. The other profiles have no implied approval. In particular, keep the full renderer for occlusion, garment openings, ear placement and recoloring. The exported plates alone do not encode those operations.

After rebuilding and registering, run these from the branch root.

    node studies/22/check.cjs
    node studies/22/wardrobe.cjs
    node studies/22/isolate.cjs
    node studies/22/evidence.cjs
    node quality/package-test.mjs
    node quality/regression.mjs && node quality/report.cjs
    node .agents/skills/avatar-review/check.mjs review woodland

The evidence command refreshes the Woodland validation pictures. The isolates command renders every registered plate over dark, light and teal surfaces under reports/. Inspect the source transparency and final composition together. Re-run review after documenting any changes. Only the existing master has artistic approval.

### 22F fitting comparison

[Previous and revised pairs](comparison.webp) cover two openings, three bulky hairstyles under hats and the wire frames with jewelry. Each pair uses matching settings. Use [all coats](coats.webp), [hair combinations](locks.webp) and [details](details.webp) for broader checks.

From the repository root after building the preview, run

```sh
git show af75d51:previews/woodland-22.html > /tmp/woodland-before.html
node studies/22/comparison.cjs /tmp/woodland-before.html
node studies/22/seams.cjs
```

Passing the previous preview to seams.cjs should reproduce AV-018 and AV-019 and exit unsuccessfully.

### Perspective and hair pigment

[Matched renders](depth.webp) show the bridge, cap, hair dye and Coast controls. Run these from the artwork root after rebuilding the preview.

```sh
git show f7e8102:previews/woodland-22.html > /tmp/previous-fit.html
node studies/22/comparison.cjs /tmp/previous-fit.html --depth
node studies/22/perspective.cjs
node quality/pose-test.mjs
```

For a negative control supply /tmp/previous-fit.html to perspective.cjs. See [pose before parts](../../production/POSE-FIRST.md) before commissioning additional pieces. The current study uses existing painted sources and runtime clipping. New clothing should ship as separate front and rear panels.
