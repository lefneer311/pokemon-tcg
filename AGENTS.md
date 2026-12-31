# Player portrait work

These instructions apply to the new painted player avatar project. Other Story Mode work retains its existing workflow.

**Illustration first.** For each pose present one fully rendered original portrait for explicit artistic approval. Stop there. Approval of workflow alone never authorizes registration, masks, layers or swaps. After approval derive registration from that exact illustration and draw complete independent surfaces. Never cut up the reference.

1. Start with [the studio handoff](portrait-studio/README.md), its current milestone and the Academy art guide sections listed there. Run `node portrait-studio/check.mjs` from the repository root. Report missing inputs or a failed baseline before building on it.
2. Use the repository skills under `.agents/skills/`. Read the relevant SKILL.md before each task, including revisions. Read them directly if the client does not auto-discover them.
   - New character, registration or pose → [portrait-pose](.agents/skills/portrait-pose/SKILL.md)
   - Drawing, fitting, masking or generating a part → [portrait-component](.agents/skills/portrait-component/SKILL.md)
   - Rendering, color, occlusion, controls or export → [portrait-assembly](.agents/skills/portrait-assembly/SKILL.md)
   - Every submission, test or approval → [portrait-review](.agents/skills/portrait-review/SKILL.md)
3. Start every player art source here from a blank canvas. Do not fetch, copy, trace, sample, condition on or recover earlier experimental avatar work, including Woodland and Laboratory. This includes flattened images, layers, guides, coordinates, prompts, code, masks, tests, review images and prior approvals. Do not cherry-pick or merge the experimental artwork branch. This applies even to temporary references and automated generation scripts. Prior narrative art and the shipped avatar editor are outside the studio input set.
4. Keep work in `portrait-studio/` and its repository instructions and skills. Preserve the playable editor, saved avatars, the ordinary build and deployments while prototyping. Integration is a separate task. A missing asset stays pending. Never fill a gap with a previous portrait.
5. Run both commands in the handoff before submission. Report exactly what was exercised, missing evidence and the next smallest task. Tests do not grant artistic approval. Do not publish, deploy or replace game art as part of a studio review.

## Fixed anatomy and approval gates

Follow [fixed registration](portrait-studio/REVIEW.md#fixed-registration) on every portrait turn. Paint each component precisely on the native raster grid. Keep approved anatomy, proportions and paintings immutable. Only layering and reversible occlusion masks may change after approval. Plan separate depth pieces where needed. Never transform parts to make them fit. Pass the current visual gate in the studio README before touching the next component. Run the native assembly check alongside registry checks. Historical studies are never fallbacks.

For component fits follow [the catalog fit procedure](portrait-studio/FIT.md). Test exposed anatomy, lining and internal contours as well as coverage. Run all README checks and retain a failing regression fixture for each reported defect. Keep rejected renders out of artwork inputs.
