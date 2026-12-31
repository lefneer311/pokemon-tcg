**Rejected for silhouette and finish. Archive only. See [raster study](raster.md).**

# Mira • relaxed forward • 01B fit 01

2026-12-31 (workspace clock). User approved art and anatomy of mira-forward-01 at 9139e28, recorded in 90b42c7. Sole visual input is that registered PNG. Original studio drawings made manually with SVG paths. No extraction, model, seed, external imagery or generation prompt. Brief from the user and PLAN 01B — match the approved image at equal scale, construct hidden anatomy and compare rough swaps before painting.

Use the reference's 1254-unit square, top left origin, x right y down. Every file shares the same 1024-square viewport. No mirroring. Screen left is the near shoulder. Keep its high forward roll, the long downward slope to the far lapel, direct gaze, head lean and warm top-left light. Eyes at (557,446) and (759,416), chin near (706,723), shoulder seam through (211,959). Concealed scalp, clavicles and upper arms are estimates.

Draw landmark and permission paths first. Separate rear coat, back hair, torso and jaw shade, shirt, knit, coat, optional plait and binding, skull and ears, features, earring, brass frames and front hair. Check bare against covered, both fringes with and without a crossing. Hold central face, neck and opposite garment fixed for hair changes. Default colors only, no optional cast. Store stack order and source hashes in assets.json.

Initial fit inspection exposed shirt edges beyond both shoulders and a thin stray-looking far temple strand. Refit the sleeve outlines and temple lock using the same reference and zones. Recheck the outer shoulder silhouettes against bare and shirt states. Matched comparison inputs are mira-forward-01 and mf-matched. Circle checks use matched, short and long.

## Fit submission

[Reference left, assembly right](../assets/front/mira/fit/compare.png) · [Nine states](../assets/front/mira/fit/review.png) · [Isolated RGBA](../assets/front/mira/fit/isolates.png) · [Local colors and marks](../assets/front/mira/fit/samples.png) · [Circle proxies](../assets/front/mira/fit/round.png)

Inkscape page exports with Pillow source-over. The comparison uses the untouched approved reference scaled uniformly for display. Sources, exports and assemblies use mf- IDs. Read the grid in rows — base, features, uniform / uncovered, matched, short / long, cross, overlay. Axes and binary permission regions are separate files. The far and near spectacle pieces sit beneath the front locks. The plait passes behind the ear and over the near lapel. Only the front curl is shortened for clearance. The lining continues behind the torso.

Run node portrait-studio/proof.mjs from root (Node and Python with Pillow). Nine assemblies rebuilt exactly. Nine localized comparisons passed. Fringe swap changed 71677 pixels without braid and 71726 with it. Plait removal changed 58706 and 62151. Brow omission changed 2851 under the wave vs 3090 exposed. Outfit changed 283598. Four exact removal checks passed and a corner defect was rejected for each zone.

Fit recommendation — compare jaw angle, high near shoulder and temple contact with the illustration. The front wave partly covers the near brow. The low tie falls outside the circular crop. The crown has little spare space. The far flyaway, simplified curl mass and inferred collar back need artistic review. No final painting, score, game evidence or 108-state run. Await explicit fit decision before 02.
