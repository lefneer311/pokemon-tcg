# How the portrait is built

**Goal.** A player can change any supported choice and keep the same person, pose, materials and lighting. The editable illustration is the source of truth. A finished image is a render of those parts.

## Milestones and evidence

| Step | Produce | Decision before expanding |
|---|---|---|
| 01A · Illustration | One finished transparent portrait in the Academy style. Resolve expression, anatomy, garment weight and lighting in the complete image. | Stop for explicit approval of this exact illustration. Revise the whole portrait if declined. |
| 01B · Registration | After approval, study that image for axes, landmarks, boundaries and depth. Construct new guides, complete hidden surfaces and watercolor raster swaps. | Compare the assembly to the approved illustration at equal scale. Obtain fit approval before production layers. |
| 02 · Independence | Approved construction painted in layers. Add a pair of eyes, nose, mouth and a complete brow pair. Build a minimal offline compositor and the six views in REVIEW. | Are the hidden surfaces complete? Does the same brow work bald and under the fringe? Verify the actual exported stack. |
| 03 · Swaps | Add a second brow pair and a short nape. Finish both fringes and the braid. Render 108 diagnostic states and individual facial omissions. | Review visible changes, empty slots and reversibility. Repair the affected layer and rerun. |
| 04 · Intersections | Fitted cap, glasses, earrings, second nose, high collar, contrasting pigments and two fresh scenes | Test the full high-risk groups listed in REVIEW. Resolve geometry before adding more styles. |
| 05 · Transfer | Rebuild the same player's small catalog on a new frontal drawing | Compare identical selections across views for identity, accuracy and time per accepted piece. |
| 06 · Catalog | Expand toward the six source views and five to ten options per category in catalog.json | Complete five viable options across supported views first. Audit parity and review in game-sized mockups before expansion. |
| 07 · Integration | Separate, explicitly scoped game change with save migration, tests and rollback | Only after the studio works. No publishing during art reviews. |

Update the handoff when review evidence warrants it. Preserve rejected studies as rejected records, never as inputs to the next job.

## The drawing system after illustration approval

- Design the same person in every pose. Start relaxed and forward-facing. Repeat illustration approval separately for the reverse quarter-turn and subsequent views. Mirror an assembled subject only where light, handedness and other asymmetry permit it. Leave scenes, UI and lettering fixed. A mirror shortcut must not change the player's identity.
- Use one 1024 × 1024 registration per pose and anatomy, origin at top left, x right, y down, in unmirrored pixels. A larger working drawing may export through a common scale. Do not trim and recenter parts individually. Keep hair and hats inside the intended square and check a circular crop.
- Construct new geometry with editable paths and named marks. Define a scalp curve, hair overlap band, temples, eye axis, eyelid and brow tracks, nose bridge and projection, mouth axis, jaw, ear roots, neck edges, clavicles, sternum direction, unequal shoulder slopes and collar opening. Record depth as well as position. Store intended coverage and protected regions separately from candidate paint.
- Draw the entire scalp, ears, jaw, neck, shoulders, upper arms and a modest neutral base garment. Preserve the jaw shadow on the anatomy. Complete the shoulder underneath long hair. Split the collar into rear and foreground. Use the same anatomy for every outfit in that view.
- Paint each part independently in raster from the approved portrait, including fit trials. Use coordinates only for measurement. Do not render paths, trace silhouettes, apply grain to vector fills or force paint into geometric templates. Keep editable sources with named groups for guide, ink, local color, shaped shadow, highlights, texture, material masks and any local cast shadow. A layered drawing or registered group of source files is acceptable. Exclude guides from the export.
- Draw with neighbors visible. Hide them to finish covered portions. Try the shortest, widest and highest neighbors before adding detail. Export a common transparent square for each piece. No flattened master decomposition, image subtraction, per-channel corrections, silhouette repair images, baked adjacent colors or global fixes triggered by a selector.

## Visual direction

Use the Academy's Sunlit Analog Adventure treatment. Create new close-up samples of one tapered eyelid and brow, hair edges and highlights, shadow shape, fabric stitching, skin and textile swatches. Fix one warm upper-left light for the pilot, dark local contours with fine inner lines, one decisive cel shadow and restrained highlights. Keep subtle grain stable. Favor expressive natural proportions, a readable gaze and an age-appropriate practical outfit. Use richer painted scenery with quiet space around the face. Compare candidates at equal head scale, including the actual small circular and versus crops. Revisit style samples only as a versioned design change.

## Choices and depth

| Player choice | What the renderer owns |
|---|---|
| Eyes and eyebrows | Coordinated near/far pairs, separate choices. Keep the brows complete under the fringe. Iris pigment excludes lashes, sclera and catchlights. |
| Nose and mouth | Nose owns its local contour and occlusion mask for the far frame. Mouth owns expression accents. Respect the jaw envelope or draw a compatible lower face. |
| Front and rear hair | Share a crown overlap band and dye ramp. Front owns the fringe. Rear reaches the roots and can own a foreground crossing, braid and separate tie. The tie follows its hairstyle. |
| Clothing | Rear collar behind the body and complete garment in front. Two material channels, fixed neck. |
| Eyewear and earrings | Separate near/far frames, temples and contacts. Use the ear and projected nose to hide the right portions, including the far pad. |
| Headwear | Clip only the affected hair at the fitted rim. If the volume requires compression, draw a declared local hair variant. Model the visible underside of the bill and avoid exposing the crown interior. |
| Background | Composite behind the isolated subject. Preserve opaque foreground pixels when switching scenes. |

Export ordinary RGBA pieces. Use the same source-over operation in previews and production. Clip a contact shadow to its receiving surface before compositing. A fringe can own a small forehead shadow. It cannot switch the skin, neck or jacket. Keep cast shadows independently inspectable. No implicit alternate pose or cross-pose scaling.

## Later integration

The current editor combines hair into one field and exposes two clothing colors. Independent front and rear hair and outfit IDs require a versioned save format. Preserve the original appearance until the user explicitly saves a new one. Test old values, validation, offline behavior, profiles, battle displays and tournament posters. Store selections independently from a cached render. Keep the game usable while studio work proceeds.
