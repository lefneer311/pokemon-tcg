# Player portrait work
Every new doll requires the bilateral shoulder, clavicle and chest support map in [Gate 02](portrait-studio/FIT.md#required-support-map-for-every-new-doll-gate-02). Obtain explicit overlay approval before freezing registration. Preserve existing frozen revisions.

These instructions apply to the new painted player avatar project. Other Story Mode work retains its existing workflow.

**Doll first.** Current scope is authoring software and documentation only. No new artwork, including demos, revised assemblies or generated guides. Test with numeric fixtures and transient nonfigurative buffers. Do not resume Mira. When artwork is explicitly commissioned, begin with one original continuous painted doll per pose. Lock that exact doll after anatomical review. Register landmarks on it and fit every part to it. No finished portrait prerequisite.

1. Start with [the studio handoff](portrait-studio/README.md), its current milestone and the Academy art guide sections listed there. Run `node portrait-studio/check.mjs` from the repository root. Report missing inputs or a failed baseline before building on it.
2. Use the repository skills under `.agents/skills/`. Read the relevant SKILL.md before each task, including revisions. Read them directly if the client does not auto-discover them.
   - New character, registration or pose → [portrait-pose](.agents/skills/portrait-pose/SKILL.md)
   - Drawing, fitting, masking or generating a part → [portrait-component](.agents/skills/portrait-component/SKILL.md)
   - Rendering, color, occlusion, controls or export → [portrait-assembly](.agents/skills/portrait-assembly/SKILL.md)
   - Every submission, test or approval → [portrait-review](.agents/skills/portrait-review/SKILL.md)
3. Start every player art source here from a blank canvas. Do not fetch, copy, trace, sample, condition on or recover earlier experimental avatar work, including Woodland and Laboratory. This includes flattened images, layers, guides, coordinates, prompts, code, masks, tests, review images and prior approvals. Do not cherry-pick or merge the experimental artwork branch. This applies even to temporary references and automated generation scripts. Prior narrative art and the shipped avatar editor are outside the studio input set.
4. Keep work in `portrait-studio/` and its repository instructions and skills. Preserve the playable editor, saved avatars, the ordinary build and deployments while prototyping. Integration is a separate task. A missing asset stays pending. Never fill a gap with a previous portrait.
5. Run all checks in the handoff before submission. Report exactly what was exercised, missing evidence and the next smallest task. Tests do not grant artistic approval. Do not publish, deploy or replace game art as part of a studio review.

## Authoring and approval

Follow [milestones](portrait-studio/PLAN.md), [fit](portrait-studio/FIT.md) and [review](portrait-studio/REVIEW.md). Technical work can precede art. Never transform the doll or borrow another anatomy mask. Draft components can move, rotate, scale independently, deform, be masked or repainted while previewed on the doll. Preserve originals. After explicit approval freeze the fitted revision, controls and registration. Reopen changes as a versioned draft. Approval of one pose or a tool does not approve another pose or any art.

Keep named design references separate from each doll's fitted versions. Use only declared eligible inputs. No unsolicited external generation or uploads. Keep synthetic tests out of the art registry.

## Assembled portrait review

Use [the finishing protocol](portrait-studio/REVIEW.md#independent-artistic-review) before proposing catalog expansion. Map far and near lids, pupil anchors, orbits and cheek response per pose. Fit expressions as coordinated sets. Keep contact shadows on named receivers and material corrections reversible. Supply guide-free native A/B frames and a blind review before disclosing generation history, defects, timing or test scores. An author’s self-assessment cannot substitute for an independent decision. Keep the submitted source revision reproducible.

## Autonomous portrait production

Follow [the 22-stage protocol](portrait-studio/WORKFLOW.md) within the existing gates. One request can cover multiple authorized steps. Inspect each rendered stage separately, retain failed attempts and stop at missing evidence or approval. Never promote a retrospective audit, a self-review or a passing test to independent artistic approval. A failed gaze or mouth turn reopens construction before any redraw. Preserve historical fits as separate drafts.
