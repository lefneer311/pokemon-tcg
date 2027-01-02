# Doll-first milestones

The [22 production stages](WORKFLOW.md) subdivide these gates. Run `node portrait-studio/workflow.mjs --plan` from the repository root for the ordered evidence and inspection list. Prior approvals retain their original scope.

Build and test software independently of art gates. The relaxed forward doll passed Gate 01. Its approved Gate 02 registration is frozen as relaxed-r1. Gate 03 passed review. Gate 04 passed review. Gate 05 passed review. Gate 06 passed review. Gate 07 approved. Review every eye style at three sizes and four angles (−5°, original, +10°, +15°). Gate 08 approved. Gate 09 approved with separate light and coat braid fits. Gate 10 approved. Gate 11 approved. Gate 12 Lark draft returned to stage 3 for construction review. The user authorized internal checkpoints for this run only. For artwork stop after each row for explicit review. Changes of pose, anatomy or camera start a new doll revision and invalidate dependent fits until reviewed.

| Gate | Deliverable | Evidence |
|---|---|---|
| 01 | One unadorned continuous original doll, including face planes and ears | Bare full-size anatomy, lighting and silhouette |
| 02 | Named landmarks, bilateral [support map](FIT.md#required-support-map-for-every-new-doll-gate-02), attachment curves and protected regions | Review both shoulder and chest surfaces and continuous clavicles on a native overlay beside the clean doll before freeze |
| 03 | Local authoring bench | Run the synthetic production rehearsal. Verify template, preset, mesh, mask, sync, revision and combination workflows on the reviewed doll before production use |
| 04 | Shirt drawn over the locked doll | Neckline, armholes and hidden surfaces |
| 05 | Vest | Shirt alone and layered, verify placket and sleeve clearance |
| 06 | Coat with separate depth pieces | All supported outfit stacks, collar and lapel contacts |
| 07 | Separate eyes, brows, nose and mouth | Expression, perspective, individual omissions |
| 08 | Spectacles, earrings and necklace | Bridge, temples, piercing and gravity in this pose |
| 09 | Front, top and back hair, extensions and ties | Shared joins and combination sheets including accessories |
| 10 | Per-material dye masks and ramps | Extreme colors preserve texture, ink and lighting |
| 11 | Scenes and player preview | Transparent subject, portraits in game-sized mockups and saved choices |
| 12 | Catalog and pose expansion | One complete pilot first. Measure fit time, parity and defects per doll |

## Hybrid production

Krita owns editable raster paintings and local corrections. Use lossless transparent PNG for interchange, JSON for reversible registration. The local editor owns live placement. OpenCV can measure overlap and residuals independently. Blender may supply authorized camera, pose and garment references for later views. Controlled generation is optional for commissioned drafts only. Record all inputs. Never assume a generated placement is accurate. Evaluate PixiJS mesh and shader rendering for production once native exports are verified. Separate integration approval is required before game changes.

## Visual direction

Use the Academy's Sunlit Analog Adventure treatment. Create new close-up samples of one tapered eyelid and brow, hair edges and highlights, shadow shape, fabric stitching, skin and textile swatches. Fix one warm upper-left light for the pilot, dark local contours with fine inner lines, one decisive cel shadow and restrained highlights. Keep subtle grain stable. Favor expressive natural proportions, a readable gaze and an age-appropriate practical outfit. Use richer painted scenery with quiet space around the face. Compare candidates at equal head scale, including the actual small circular and versus crops. Revisit style samples only as a versioned design change.

## Choices and depth

| Player choice | What the renderer owns |
|---|---|
| Eyes and eyebrows | Coordinated near/far pairs, separate choices. Keep the brows complete under the fringe. Iris pigment excludes lashes, sclera and catchlights. |
| Nose and mouth | Nose owns its local contour and occlusion mask for the far frame. Mouth owns expression accents. Respect the jaw envelope or reject the expression. |
| Front, crown and rear hair | Share a crown overlap band and dye ramp. Front owns the fringe. Rear reaches the roots and can own a foreground crossing, braid and separate tie. The tie follows its hairstyle. |
| Clothing | Rear collar behind the body and complete garment in front. Two material channels, fixed neck. |
| Eyewear and earrings | Separate near/far frames, temples and contacts. Use the ear and projected nose to hide the right portions, including the far pad. |
| Headwear | Clip only the affected hair at the fitted rim. If the volume requires compression, draw a declared local hair variant. Model the visible underside of the bill and avoid exposing the crown interior. |
| Background | Composite behind the isolated subject. Preserve opaque foreground pixels when switching scenes. |

Export ordinary RGBA pieces. Use the same source-over operation in previews and production. Clip a contact shadow to its receiving surface before compositing. A fringe can own a small forehead shadow. It cannot switch the skin, neck or jacket. Keep cast shadows independently inspectable. No implicit alternate pose or cross-pose scaling.

## Later integration

The current editor combines hair into one field and exposes two clothing colors. Independent front and rear hair and outfit IDs require a versioned save format. Preserve the original appearance until the user explicitly saves a new one. Test old values, validation, offline behavior, profiles, battle displays and tournament posters. Store selections independently from a cached render. Keep the game usable while studio work proceeds.

### Quality checks for new production passes

- Gate 02 records projected pupil centers, near and far corners, lid curves, brow support and cheek volumes. Keep inferred points explicit.
- Gate 07 fits a coordinated expression and its alternate. Compare expression changes without accessories, then with frames at every supported size and inclination. See [facial fitting](FIT.md#facial-fitting-and-contact-light).
- Gates 08–10 assign shadow ownership and treatment per material. Compare with each effect disabled and include a binding without decoration.
- Gate 11 captures matched native and reduced frames. Gate 12 collects [independent judgment](REVIEW.md#independent-artistic-review) before attributing errors or authorizing expansion. Lark R2 is a study with the existing map and a supplementary expression rig.
