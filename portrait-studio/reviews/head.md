# Mira · head registration

Fit one reversible bare skin plane with both ears above the existing torso. Use only mira-forward-01 as the painting reference. Preserve neck shadow, collar and shoulders. Compare the checked native planes from shirt, vest and coat against mira-fixed-review-02, mira-fixed-vest-review-02, mira-fixed-coat-shirt-02 and mira-fixed-coat-vest-02. All feature and hair controls remain off.

## Painting prompt

Paint a new independent blank head base layer for the supplied watercolor portrait at EXACT same coordinates, scale, and tilt on transparent 1254x1254 square. Absolutely preserve framing. Only the bare featureless head skin including two complete detailed ears, ending at the fine ink jaw line. No neck, no shoulders, no hair, no eyebrows, no eyes or eyelids, no nose, no lips, no glasses, no earrings. Smooth uninterrupted golden terracotta watercolor skin, subtly grainy, same narrow warm light on left cheek, thin brown ink contour. Reconstruct hidden scalp and temples naturally. Crown at y=95. Ear on viewer left x410-510 y455-588, right x840-900 y394-547. EXACT asymmetric tapered jaw from x510 y578 through x545 y643, x620 y690 to softly rounded chin lowest point x705 y723 then up to x795 y655 and x840 y550. Head must remain in upper half of frame. Transparent lower 42% empty. No background or other elements.

## Fit review pending

[Reference](../assets/front/mira/illustration/forward-01.png) · [Head alone](../assets/front/mira/fixed/head.png)

| Shirt | Shirt with knit |
| --- | --- |
| [Open collar](../assets/front/mira/fixed/head-shirt.png) | [Vest](../assets/front/mira/fixed/head-vest.png) |
| [Coat](../assets/front/mira/fixed/head-coat-shirt.png) | [Coat and vest](../assets/front/mira/fixed/head-coat-vest.png) |

The raw source is mira-fixed-head. See assets.json for the four outfit dependencies and digests. head.mjs composites the same 1254-square skin and ear plane over the live stack in each case. Only alpha values at or below 3 are suppressed to clear stray wash. No transform or additional shadow. Toggle 7-head in the batch copy to expose the original neck.

At columns 545, 620, 705 and 795 the lower edge falls on rows 650, 697, 726 and 656, respectively. Reference estimates are 643, 690, 723 and 655. The chin reaches row 727. Inspect the slightly lower near jaw, short visible neck shadow and clearance above both raised collar ends. The central seam test also runs with a deliberate pinhole. Head shape under the curls is inferred. Hair, face, jewelry and glasses remain absent. Hold for user review before further work.
