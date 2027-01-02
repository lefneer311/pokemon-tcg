# Review gates
Gate 02 requires the [bilateral support map](FIT.md#required-support-map-for-every-new-doll-gate-02) on every new doll. Check the bare overlay at native size, clavicle continuity, shoulder pitch and chest depth on both sides. Record inferred points, resolve ambiguous depth with a side sketch and obtain explicit review before freezing.

Tool checks may run before any art. Use synthetic cases, including failures. Do not submit mock data for artistic approval. During commissioned work the first decision is the continuous bare doll alone. Review anatomy, pose, negative space, jaw, neck length, clavicles, shoulder pitch, lighting and scale. Then review the landmark overlay. Freeze the doll ID, source digest, native dimensions and map revision. No old approval transfers.

## Register inputs before using them

Keep existing records and exclude rejected inputs. For each new file under `portrait-studio/assets/`, add an entry to assets.json. Paths are relative to the studio. Use a new ID and path for each revision. The following example describes the fields only. Replace the sample values with real observations.

```json
{
  "id": "turn-guide-r1",
  "path": "assets/three-quarter/pilot/construction/guide.svg",
  "origin": "new",
  "inputs": [],
  "sha256": "<hex digest of the exact file>",
  "status": "draft",
  "notes": "Constructed from a blank document. No image inputs."
}
```

Compute a file digest with `sha256sum <file>` or an equivalent tool. Use `new` only for fresh sources without image inputs. Use `derived` with every direct input ID for edits, exports and review sheets. In-progress sources can be combined for review. Rejected sources cannot feed active work. Mark a record `approved` only after a real review and record the decision in its `approval` field. All upstream artwork for approved output must itself be approved. A file hash verifies the recorded bytes. It cannot prove how somebody created them.

For each job record the actual brief, inputs, tool or model and settings if known, literal prompt if generated, revision, source and output IDs, selected controls, tool checks and visual verdict. Record unavailable information as unknown. No secrets, signed URLs or embedded source images in logs. Keep all visual inputs local and registered, including references embedded in editable documents. Inspect embedded resources manually. An agent must never infer acceptance from a previous session, visual similarity or green tests.

## Fitted component evidence

Show source isolation, fitted isolation, the bare doll, minimal and maximal supported neighbors, and a guide-free native assembly. Inspect small crops, material controls, hair clearance, facial direction and internal seams on light and dark. Keep original editable drafts, fit recipe, depth order, mask ownership, material IDs and transparent exports. Freeze approved components. A changed fit is a new revision. Verify each toggle restores its baseline. For expanded catalogs use the following checks.

- Exercise every front × rear × hat, braid × collar, nose × eyewear and earrings × hair combination. Include extreme pigments, a dark and a pale scene, both orientations where supported and the smallest actual display size. Check that the shadowed braid and lit fringe share a dye.
- Before toggling, define allowed regions from reviewed geometry. Include both silhouettes for a swap, expected occlusion and authorized shadow edges. Keep the protected center of the face, neck and garment outside the change region unless deliberately covered. Never infer permission from a candidate image or its observed differences.
- Call `assertChange(before, after, allowedPixels, mutableOwners)` on unscaled deterministic frames. Each frame has `rgba` bytes and an `inputs` object mapping stable owner names to the ordered IDs and digests actually used. The mask has one 0 or 1 per pixel. Declare only the owners legitimately controlled by the action. This checks locality and unrelated inputs. Check that a visible option really appears and that no hidden feature resurfaces within an allowed region.
- Compare A → B → A with a fresh A, and render the same selections after different click orders. Use exact comparison for unchanged regions with a fixed renderer. For a second viewer, examine antialiasing and color conversion separately. No requirement to match an unrelated painting.
- Demonstrate a failed test for a stray mark, a connected skin or jacket substitution and an empty visible part. Use synthetic corruptions on test copies. Never import a historical failure as a fixture.

## Review record

Copy this list into a review entry for the milestone.

- Source revision, view, anatomy family, asset IDs and prior decision
- Tools, inputs, actual instructions, known settings, creation date and usage rights
- Before/after sheets, registration overlay, isolated parts and technical checks
- Failures, smallest reproducible selections, proposed component fix and rerun
- Academy §10 scores with reasons when final painting is available. Mark missing in-game evidence pending. A rough study is eligible for construction review only.
- Technical status, visual recommendation, actual reviewer decision and date, remaining work

The technical result and artistic decision are separate. Stop expansion where a defect would be multiplied across poses. Do not mark an unrendered asset complete.

## Independent artistic review

Start a fresh review with a person who did not produce the portrait. Use the local [blind review](AUTHORING.md#expression-and-finishing-study) or neutral randomized frames. Present the same doll, crop, outfit, scene and expression at equal resolution. Hide identifiers, technical results, generation effort, the producer's score and defect hypotheses. A reviewer who has already studied both revisions is informed, even when the order is randomized.

First record what the character appears to be looking at and feeling, the first visual distraction, whether weight and light read naturally, and whether the surfaces appear painted together. Compare the full frame and native face, then actual game-size crops. Allow both or neither to pass. Download the judgment before discussing the process. Keep independent notes separate from the producer’s assessment and the technical report. Do not commit private feedback without authorization.

After reveal, inspect named issue crops, the overlay and effect switches. Score the guide's eight criteria with reasons and link the exact hashes. Report missing evidence and disagreements. An automated workflow test never counts as a reviewer. Record the user's final decision separately.

## Staged production review

Apply the [workflow](WORKFLOW.md) even during single-request runs. Obtain the art director’s observations before disclosing the technical findings. Retain a decision reference with any authorized human feedback. Report disagreement explicitly. A high average cannot clear a failed contact, missing proof or rejected anatomy.
