# Laboratory · revision 11

Open [Portrait Workshop](../../previews/studio.html) offline and select **Laboratory · painted layers**. Use **View** to compare the master, **Restore painting** to reset the controls and **Save PNG** to export at 1024 square.

![Nine renders from the actual layer editor](sheet.png)

## How it works

[The master](../lab-10/master.png) supplies the visible drawing. [The generated underpainting](base.png) supplies hidden areas of the scalp, ears and neck. [Registration code](../../separate.mjs) assigns original pixels to full-canvas, lossless WebP plates and continues obscured strokes using samples from the painting. Rebuild from the branch root with Node and ImageMagick. The registered source is the approved 1024 square [figure](../lab-10/figure.webp).

The [part list](../../avatars/poses/forward/laboratory/parts.json) has eleven default plates and two alternatives for specific overlaps. The [renderer](../../painted.js) draws the coat and skin, short rear hair, eyes, brows, nose, smile, sweep, hoops, smaller piercings and frames. It uses uncovered hair when the hoops come off and an extended neck for Varsity. The reference image is only used by the comparison view. The layer editor can swap in selected earlier paintings at anchors for this head tilt. Source coordinates follow the [master record](../lab-10/README.md). Skin, hair, iris, frame, cloth and bow pigments remap by material. Restore painting bypasses recoloring on the extracted layers.

This is one forward Girl base. The other legacy faces retain their own editor. Neither the Boy base nor other poses have been repainted here. The game and TrueNAS assets have not changed.

## Checks and limits

Run `node separate.mjs`, `node build.mjs`, `node check.mjs`, `node review.mjs`, `node lab.mjs`, `node study.mjs` and `node assembled.mjs` with Playwright and Chromium. The final script saves the exact configurations shown above. The first row shows original assembly, jewelry and glasses removed, then hair removed. Other rows test alternate features, rear hair, jacket, palette and orientation.

The [default assembly](assembled.png) matches [the master render](../lab-10/portrait.png) byte for byte, including the collar opening and all piercings. This also preserves the previously reviewed [crop](../lab-10/crops.png), [values](../lab-10/grayscale.png) and [versus comparison](../lab-10/versus.png). [Unaccessorized](plain.png) and [bare](bare.png) views expose inferred artwork. At full size the uncovered brow tip, temple, ear edges and hair behind the hoops still have small visible transitions. Saturated color shifts can affect edge pixels. Swaps are experimental and need human review. Individual options are tested for visible change, not every possible combination.

Academy 0.1 preliminary review for the default assembly, 2026-12-30. Style and light 2 each for original ink and pigment. Identity and composition 2 each for unchanged landmarks and full silhouette. Technical 2 for native alpha layers and exact reassembly. Provenance 2 for recorded sources. Visual QA 1 for exposed edges on swaps. Live game readability and user review pending. Keep this study off the live mount.

## Source record

11-hidden-01 · 2026-12-30 workspace date · image_gen, transparent background · model version and seed unavailable. The [brief](base.json) lists approved project sources in submission order. [Full prompt](base.prompt.txt). base.png is a 1254 square transparent working plate, SHA256 42bacc144eeaef620596646a0539d10a0d7df02fbe7d71fffd25e7e779f41839. Accepted for hidden regions only. The original visible artwork remains authoritative.
