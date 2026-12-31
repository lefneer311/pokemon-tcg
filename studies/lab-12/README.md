# Revision 12 · Laboratory calibration

Download the raw [standalone studio](../../previews/studio.html) and open the saved HTML in a browser. Choose Laboratory and expand **Artist calibration**. The studio runs offline.

![Calibration controls](calibration.png)

1. Start with the [approved top row](../../references/approved-11/). Select glasses and hide them. Raise **Master overlay** to compare with the original painting. Lower it again to inspect the uncovered eyes.
2. Drag a landmark or select it and enter X and Y on the 1024 square. Left and right refer to the original canvas even when mirrored. Set each pupil first, then each pair of eye corners. Pupil spacing changes paired scale and angle. Corner spacing adjusts individual eye size. Move the bridge to seat the frames and check the nose tip independently.
3. Landmarks affect every linked part. For one variant only, select its active layer and adjust scale, rotation or offsets. Restore hidden layers before saving. **Compare PNG** places the master on the left and the current portrait on the right without guides.
4. **Save locally** and **Load saved** use browser storage when available. **Export JSON** and **Import JSON** transfer fitting values, including hidden layers. Record the selected appearance separately. **Reset fitting** restores the original geometry and leaves the saved copy intact.

Only the forward laboratory girl has a calibrated profile. [Bindings](../../avatars/poses/forward/laboratory/landmarks.json) define the scale and angle pair and optional placement point. Unbound marks such as the chin are inspection guides. The studio moves painted layers as units, with separate sides for eyes and earrings. It cannot repaint anatomy. Each future face and pose needs its own measured profile and compatible art.

[Review all nine renders](sheet.png). Only the top row is approved.
