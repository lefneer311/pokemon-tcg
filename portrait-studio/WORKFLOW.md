# Production in 22 stages

Read [the milestone approvals](PLAN.md) first. Use the following commands from portrait-studio. The plan lists every stage, parent gate, required evidence slot and inspection question in order.

```sh
node workflow.mjs --plan
node check.mjs
node workflow.mjs lark-audit.json
```

## Operating rules

Each stage enters with the prior accepted revision, its evidence, the current brief and the exact doll ID. Start stage 1 with a reserved ID. Register the actual doll before stage 2 review. A single prompt authorizes only the scope it specifies. Never transfer approval from another run.

1. **Illustrator.** Record the change and working time. Preserve source bytes. Submit named, native, guide-free views and separate diagnostics. Use the existing pose, component and assembly skills. Mark uncertain or hidden surfaces explicitly.
2. **Art director.** In a separate context inspect the actual render before seeing production history, test results or scores. For the brief inspect the written intent. Describe perceived gaze, expression, lighting and first distraction. Zoom to native contacts and return to player scale. Record a finding for every question. Use [blind review](REVIEW.md#independent-artistic-review) for comparisons. Neither candidate may pass.
3. **Technical inspector.** Independently check native registration, asset ancestry, completeness, omissions, mask spill and export parity. Inspect the named files and apply the [fit rules](FIT.md). Record commands and discrepancies. An answer that fails or remains uncertain requires a defect or a pending decision.
4. **Recorder.** Append the attempt to the run file. Advance only when both reviews pass with no defects and required approvals exist. In production mode at every gate boundary and at the stage 4 overlay obtain explicit human acceptance of the exact revision. Leave the attempt pending outside the accepted sequence if evidence or a reviewer is missing. Never invent reviewers. A checker can validate declarations and digests but cannot authenticate identities or judge an image.

## Construction and proof

- **1–2.** Specify age range, build, attitude, light source, near side, camera and intended fixation. Examine the undressed silhouette and negative space. Check both arm widths, trapezius turn, jaw shadow and continuous neck tone before placing any features.
- **3.** Establish yaw, pitch and roll from the silhouette, chin and visible ear. Draw or model curved horizontal sections and the midline from brow to chin. Locate both globe centers, radii and socket depths. Aim both visual axes at the same named point in space. For distant gaze document the common direction. Project the iris planes separately from lid openings. Show the ridge above each socket and the bridge, tip and wings in that same orientation. Establish a curved dental arch with distinct near and far depths. Check a second construction view if depth remains ambiguous. Blender is optional.
- **4.** Compare the clean doll, construction and map on the identical grid. Trace face, ear, support, clothing and hair paths with protected regions. Mark both upper ear-to-skull junctions for frame arms and both neck-to-trapezius contacts for the chain before designing accessories. Check the bilateral support map in FIT.md. Mark inferred pins. Obtain overlay review before continuing.
- **5.** Use temporary construction proofs or retained registered expressions without hair, accessories or clothes. Compare open and closed mouths. Hide each eye in turn and describe the apparent target, then compare binocular gaze. Verify lid contact and visible sclera. Check both mouth corners, teeth, lower lip and cheek response against the arch. A straight midpoint comparison alone cannot establish fit.
- **6.** Freeze the accepted source and map together. Rehearse the bench on the reviewed template per [production](PRODUCTION.md). Save the rehearsal report. No component fitting against an unreviewed map.

## Component production

- **7–9.** Inspect every garment off the doll, alone on it and in each supported stack. Remove the coat to inspect the vest and the vest to inspect the shirt. Test a contrasting opening for hidden gaps. Check sleeve count, collar depth and placket turn before accepting the coat.
- **10–14.** Fit in order from eyes through brows, nose and lips. Inspect all 12 eye settings per style and expression. Compare stripped assemblies with individual omissions. If the eyes, nose and mouth disagree about the head turn, reopen construction.
- **15–18.** Check frame contacts with glasses toggled, including extreme eye settings. Inspect visible and obscured jewelry. Cycle hair joins and map braid weight, taper and restraint across each wardrobe surface. Refer to FIT.md for support contacts.
- **19–22.** Exercise extreme and linked colors, isolation, reset and persistence. Compare native, transparent and actual player crops. Enumerate valid states before rendering. Reconcile every expected ID with an output, exclusions and failures. Keep a contact sheet index. Use the README suite and retain the manifest and report. Inspect the final matched pairs independently, then compare with human judgment.

## Run records and rollback

For explicitly authorized autonomous runs use mode `draft` with an `authorization` reference recording the user’s scope. Keep the separate inspector and blind director at every stage. Stage 6 pins a provisional working copy only. No irreversible freeze, promotion or inferred human acceptance is allowed. A completed draft remains ineligible. Obtain actual gate decisions on the same revisions before production. The historical audit is diagnostic only.

Use a separate JSON file per run. Start with `{"mode":"production","doll":"reserved-id","author":"maker-id","events":[]}`. Pass its path to workflow.mjs. The [audit example](lark-audit.json) shows the event structure. In production use distinct author, technical.by and art.by identities and an actual blind review with art.blind true. Store nonnegative minutes, attempt counts, revision, change, findings, pass flags and one nonempty response per question in plan order. Record failed attempts as separate events. For audit only, null minutes mean historical effort unknown.

Each evidence slot references a unique registered ID and SHA-256. Review Markdown files under reviews/ use note- followed by the basename without extension. Retain historical evidence at distinct paths. Use an immutable review note to index multiple views. Keep private feedback local. Include human as an object with pass, revision and record pointing to the decision when required. Store authorized feedback and calibration separately. Use a new revision after rejection.

A defect contains kind and reason. Built-in routes in workflow.mjs include gaze and arch → 3, support → 4, coverage → 8, drape → 18 and bleed → 19. For another cause supply the earliest responsible stage as numeric owner. Distinguish a wrong socket from an incorrectly fitted iris. Use the earliest of all recorded origins. Replay retains the failed history while invalidating that stage and all later decisions. Recheck every dependent fit even when its source is reused. A changed doll starts a separate run.

At stage 22 record art.scores from 0 to 100 for anatomy (20%), face (20%), style (15%), fit (15%), materials (10%), gravity (10%) and customization (10%). Document deductions against visible evidence. Require 90 weighted and 80 in every category. Any unresolved defect blocks progression. Compare human and art pass flags in history.disagreement and record which defects the director missed. These weights are provisional. Only eligible true with independent records and actual approvals can enter release consideration. The command does not publish or freeze assets.

## Lark replay

[Retrospective log](lark-audit.json) · [Bare doll](assets/three-quarter/lark/doll.png) · [Construction](assets/three-quarter/lark-r3/construction.png) · [Laugh](assets/three-quarter/lark-r3/face.png) · [Smile](assets/three-quarter/lark-r3/closed.png)

The original intent and continuous doll allowed inspection to reach stage 3. This was a self-audit with access to prior findings. No independent or human decision is claimed. The model stores individual pupil contacts without a shared fixation constraint. Mouth corners and lip contacts lack a supporting arch. The stripped expressions expose both problems. The prior interpolation tests passed despite these visible failures.

Return to stage 3. Preserve the doll and all component sources. Hold stages 4–22, including redraws and registration freeze, until the construction can demonstrate shared fixation and mouth curvature. No final score or new generation attempt. The original experiment did not measure per-stage time reliably.

## Ren lessons for every new collection

1. Keep one native, guide-free portrait as the visual baseline before expanding a catalog. Record the exact doll, wardrobe, expression, lighting and crop. Approval belongs to that combination. Preserve the PNG and compare the reset export channel by channel. Document renderer rounding separately from displaced edges.
2. Assess the assembled face before judging isolated sprites. Check inward pupil spacing against both cheeks, upper lid overlap, socket shadow and light direction. Give each brow a clearance tied to its eye's opening, scale and angle. Check each eye alone and both together at all three sizes and four tilts per style. An iris centroid check cannot certify a gaze.
3. Use restrained animation shadows, readable grouped locks and dark local ink. Match the character brief when choosing facial planes, cuts and jewelry. Do not inherit another doll's whole option list by default. Fit a short foundation to both temples. Test every crown without a back against a contrasting scene and check the sides above the ears at native size.
4. If reusing a pattern, remeasure the neck exits, ear roots, lobes, chain and sleeve contacts on the new doll. Inspect shirt, vest, coat and full stack separately. Confirm that sizing lenses keeps their bridge and returns fixed. Never copy a prior approval.
5. Save and reload a nondefault combination, switch dolls, undo and reset. Compare offline and served PNGs at native size. Keep candidate exports and list which combinations remain uninspected. A self-reviewed showcase remains a draft until independent reviews and human gates are recorded.
