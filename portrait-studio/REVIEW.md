# Evidence required for a review

## 01A · Whole illustration only

Show the original at full size. Evaluate the neck joining the shoulder girdle, unequal shoulder slopes, head balance, natural gaze, clothing drape and Academy finish. Log version, prompt, source, review status and limitations. A chat-only result must be preserved as exact bytes and registered before any later use. Record explicit user approval against its revision. No guide, segmentation, component tests or extraction at this stage. Later recomposition should preserve the approved visual character. Draw occluded surfaces independently.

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

## Six mandatory views at milestone 02

Hold the settings within each row fixed except for the sweep. Use the same approved anatomy in all six.

| Setup | Sweep off | Sweep on |
|---|---|---|
| No facial features | Unmarked skin | No forehead fragments, ghost outlines or neck change |
| Brows alone | Complete tapered tails | Natural overlap at the fringe |
| All features and jacket | Complete face, neck and garment | Finished appearance with the identical source files for face and garment |

Include isolated transparent layers over light and dark backgrounds, a visible pixel difference, the actual input list and the result of independent source-over reassembly. Compare with optional cast shadows disabled first, then inspect their effect separately.

## Milestones 03–05

- Enumerate `pilotCases()` from check.mjs. Three brow states × three front × three rear × two outfit × two face states give 108 cases per view. Off states are diagnostic. Render all with the real compositor and keep contact sheets, IDs and failure crops. The pilot bundles eyes, nose and mouth for this matrix only. Also remove and swap each separately.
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

## Fixed registration

1. Verify the illustration, anatomy and approved garments against the recorded approval commits and registration.json. Mira uses mira-forward-01 (9139e28), mira-torso-wash-01 (99c8c8a) and mira-coat-wash-01 (12a42a5). The portrait governs posture and apparent volume. The torso and original coat remain fixed. Pins also identify draft paintings for reproducibility. A pin does not grant approval. Never refresh pins to clear a failed check.
2. Paint one component in raster at exact native coordinates. If a seam misses, correct only the unapproved piece in place. Discard a drifting result. Never fit by scaling, rotation, translation, stretching, warping, cropping, tracing or changing anatomy. Never broaden another garment to hide a mismatch.
3. Plan depth before painting. A single choice may own multiple full-canvas paintings and masks. Examples include a rear shirt stand, front collar and far sleeve, coat lining behind hair and lapels above clothing, rear hair and fringe, and glasses arms behind ears with rims in front. Keep each mask local to actual overlap. Never mask away a protruding arm or change an approved silhouette. Verify split pieces reconstruct the source when occluders are off.
4. Show the isolated part and native assembly with outer layers absent. Compare the shoulder pitch, neck, relative chest depth, arm width, drape and ink to the portrait at equal scale. Inspect exposed joins on light and dark. Pixel coverage cannot prove artistic fit. Stop at each requested approval. Record the exact accepted files and assembly before proceeding.
5. After approval only depth order and reversible occlusion masks may change. No repaint, regeneration, retouching, recoloring, proportion changes or substitutes. Preserve source bytes and demonstrate return to the approved view with the new neighbor hidden. If masking alone cannot solve an overlap, report it and wait for explicit reopening of the affected piece.
