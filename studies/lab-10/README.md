# Laboratory · study 10

**Awaiting visual review.** The left panel is the approved trainer. The right is the new painting on the existing Study background.

![Full comparison](comparison.png)

[Face alignment](expression.png) · [Values](grayscale.png) · [Mirror](mirror.png) · [Small crops](crops.png) · [Versus mockup](versus.png)

## Scope and registration

Girl, forward, young adult laboratory trainer. One complete figure on a transparent square. No interchangeable anatomy in this study. In the [offline workshop](../../previews/studio.html) choose Laboratory painting. Switch to Layer editor for the previous experiment. This artwork stays outside the installed library.

Approximate coordinates on the 1024 canvas, measured from the upper left. Pupil centers (457,377) and (629,364), brow peaks near (440,315) and (645,293), nose base (548,477), lip corners (505,521) and (618,507), chin (568,632). The smile lies about a quarter of the way down the nose-to-chin interval. Ear attachments near (391,505) and (721,479), with the exposed ear’s second piercing near (737,475) and two rim accents near (765,401) and (765,419). Neck sides near x455 and x664. The plum rear collar starts near y614, shoulders slope outward around y780 and cream shirt opens to y954. Use these observations for comparison only until approval.

## Review log

- Full bust and facial comparison pass for presentation. The reference puts the eye line near 35%, chin near 63% and collar near 61%. The study places them near 36%, 62% and 60%. The jaw rounds into the neck shadow, the collar clears both earrings and the shirt stays open. The head is slightly more upright and the hair has warmer highlights.
- Brow lift, small closed smile, two thin hoops and extra rim jewelry remain visible at review scale. At 40 px use gaze and overall silhouette to judge the result. The small piercings merge. White, black and busy backgrounds checked. Scene and mirror checks passed. Mirroring reverses painted light along with the subject.
- Pending independent expression review, bare anatomy, accessory removal, alternative faces, Boy, pigment masks, recoloring, other poses, game integration and approval. Existing fixture tests do not certify these features for the new figure.
- Academy §10 preliminary assessment by the assistant. Style 2 for tapered lines and flat shadows. Palette 2 for warm light and restrained plum. Identity 2 for the preserved cut and expression. Composition 2 for visible clavicles and collar clearance. Technical 2 for a registered transparent 1024 export. Provenance 2 for supplied project references and recorded prompt. Visual QA 2 for clean silhouette and ear details. In-game readability pending, with 340/84/40 px simulations only. No release verdict.

## Record

lab-10-master-01 · 2026-12-30 workspace date · Academy 0.1 · image_gen, transparent background enabled. The [brief](master.json) lists the supplied project references in order. [Submitted prompt](master.prompt.txt). Registration is the lower-left 418 px crop of the approved sheet. Revision 9 supplied as negative evidence. Model version and seed unavailable.

- master.png · 1254 square · 1925142 bytes · SHA256 3745bc38a4d268f8102bbc6ef9cd695f1486282d4875343259e3da45e6984de8
- figure.webp · 1024 square · 740324 bytes · SHA256 f82e21398dca50b2c9701c2cac50c6b7bd514c92064e41d46ae8f64697ed8e39

The source had near-opaque interiors. Register using `convert master.png -channel A -level 2%,98% +channel -resize 1024x1024 -define webp:lossless=true figure.webp`. From the repository root run `node build.mjs` and `node study.mjs` to reproduce the studio renders and compare the exported PNG to the canvas.
