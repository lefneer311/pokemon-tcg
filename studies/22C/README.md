# Woodland 22C · foundation review pending

1. [Approved master](01-master.png) establishes the camera, expression and dressed silhouette.
2. [Landmark view](02-landmarks.png) displays the new pose anatomy. Gold points are inferred. Cyan points include registration targets for the removed features. The sleeveless slate base provides modest coverage. The body map overrides the old hair crown, collar and shoulder markers without modifying the master map.
3. [Original outfit](03-outfit.png) shows only rear collar, the same anatomy and front clothing. Inspect the neck opening and shoulder depth. Hair and face parts remain off to isolate the fit.

Run `node studies/22C/render.cjs` from the repository root to export the three views and transparent plates. The renderer uses the original Woodland clothing from the old dressed study and traces its opening once. It checks named landmark neighborhoods, skin visibility and reversible removal. Shoulder checks initially failed on the original jacket landmarks. Those points remain stored separately for wardrobe use. An early split left a thin horizontal seam. The rear panel now overlaps behind the front edge.

The source is image generation output exec-a5fd8b1e-104a-485e-aeaf-80accac49fbb, saved unmodified as source.png. See attempt01.json and attempt01.prompt.txt. Inputs in order were the old uncovered.png, context.png and Laboratory assembled, plain and bare. The board bundles the overlay, master, nine and rejected study to fit the five-reference limit. The original eight-file submission was rejected before generation. The source is registered by uniform scaling from 1254 to 1024. No alternate pose art is composited.

Run `node quality/pose-test.mjs` for the approval checks and digest. The master and historical editor remain unchanged. Exact Stage E reconstruction, approval and deployment remain pending. This study tests the foundation and original clothing only.

## Second fitting

The project owner approved the process with “The process itself is now approved.” Approval of the revised artwork is pending. The prior source and renders are preserved in commit 06a3699.

[Inspect both collar contacts at 200%](detail.png). Each wing in collar.json has an independent seat and a rear boundary tied to its own neck landmark. The front opening reveals the foundation. The lining underlaps the seat so an antialiased edge cannot expose the scene. A first trial shifted the whole lining and broke the outer rim. The revision confines the adjustment to the inner right lining. The opacity test caught an additional seam at (449,621) on the left.

Image generation exec-1d58eb58-840f-44e1-97d4-42f315faa6d9 produced narrow.png from source.png, context.png and Laboratory assembled, plain and bare, in that order. See attempt02.json and attempt02.prompt.txt. Preserve the previous registration above y605 and transition to the new painting over 28 pixels of clear neck. The slate straps and V are checked at y760 and y935. Beauty Kim supplied the opening reference only. A fitted Kim outfit has not been tested.

## Third fitting

[Clean base](04-foundation.png) · [Torso guides](02-landmarks.png) · [Outfit](03-outfit.png) · [Collar](detail.png)

The dashed teal lines indicate shoulder and armhole slope. The warm dashed line estimates the front centerline from collarbones to lower crop. The lower points are inferred from the dressed pose. The V now follows this line toward screen right. The previous shirt fails the same centerline test. Shoulder, strap, collar coverage and removal checks pass. The source head remains unchanged above y622. The neck transition ends at y682. The original front and rear outfit files remain unchanged.

Source turned.png came from image generation exec-3fafacc6-ed20-43e6-ae72-b17ab3b7bce0 using narrow.png, context.png and Laboratory assembled, plain and bare. See attempt03.json and attempt03.prompt.txt. This foundation is pending artistic review.

## Torso landmark correction

The annotated review places the sternum from (615,776) to (657,954). The two lower diagonal guides follow the near and far slopes independently. The cyan garment tip at (682,1005) sits 28 pixels left of its previous position. Only the base shirt below y880 receives this local registration adjustment. Both earlier shirts fail the revised tip check. The original outfit, collar detail and master renders remain byte-identical to b1de88c.
