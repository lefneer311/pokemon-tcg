# Gate 10 · Iris clearance

[Corrected portrait](../assets/front/relaxed/dye-r3/custom.png) · [Harbour](../assets/front/relaxed/dye-r3/harbour.png) · [Editable project](../assets/front/relaxed/dye-r3/custom.json)

![Previous portrait, corrected portrait, original eyes and cyan test](../assets/front/relaxed/dye-r3/compare.png)

The first two rows compare the same custom colors before and after the correction. The lower rows compare [original paint](../assets/front/relaxed/dye-r3/original.png) with [saturated cyan](../assets/front/relaxed/dye-r3/cyan.png) without frames.

On feature/painted-avatars at ea1c58b the R2 iris selections crossed both upper lash lines. The ellipses included warm dark ink above each eye. The [correction](../iris.mjs) follows separate upper lid contours on the eye source grid, before size or rotation. It feathers inside the iris, keeping the pupil center and catchlight clear. An initial wider exclusion left a brown ring around the pupil in the cyan test. The current exclusion follows the pupil edge more closely.

2027-01-01 workspace clock. Chromium opened colors-project, saved the corrected selections and rendered the reopened project at original size and angle. The saved project differs only in the two mask PNGs. ImageMagick produced the enlarged comparison. The R2 source record, artwork and controls remain unchanged. No new generation. The correction is specific to the two recognized source and mask pairs. Custom masks need separate review. Gate 10 subsequently approved by the user at 3bb36e6.
