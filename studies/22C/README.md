# Woodland 22C · foundation review pending

1. [Approved master](01-master.png) establishes the camera, expression and dressed silhouette.
2. [Landmark view](02-landmarks.png) displays the new pose anatomy. Gold points are inferred. Cyan points include registration targets for the removed features. The sleeveless slate base provides modest coverage. The body map overrides the old hair crown, collar and shoulder markers without modifying the master map.
3. [Original outfit](03-outfit.png) shows only rear collar, the same anatomy and front clothing. Inspect the neck opening and shoulder depth. Hair and face parts remain off to isolate the fit.

Run `node studies/22C/render.cjs` from the repository root to export the three views and transparent plates. The renderer uses the original Woodland clothing from the old dressed study and traces its opening once. It checks named landmark neighborhoods, skin visibility and reversible removal. Shoulder checks initially failed on the original jacket landmarks. Those points remain stored separately for wardrobe use. An early split left a thin horizontal seam. The rear panel now overlaps behind the front edge.

The source is image generation output exec-a5fd8b1e-104a-485e-aeaf-80accac49fbb, saved unmodified as source.png. See attempt01.json and attempt01.prompt.txt. Inputs in order were the old uncovered.png, context.png and Laboratory assembled, plain and bare. The board bundles the overlay, master, nine and rejected study to fit the five-reference limit. The original eight-file submission was rejected before generation. The source is registered by uniform scaling from 1254 to 1024. No alternate pose art is composited.

Run `node quality/pose-test.mjs` for the approval checks and digest. The master and historical editor remain unchanged. Exact Stage E reconstruction, approval and deployment remain pending. This study tests the foundation and original clothing only.
