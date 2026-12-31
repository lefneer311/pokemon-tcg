---
name: avatar-artwork
description: Use before every trainer or player portrait generation, repaint, separation, inpainting or retry, including experiments. Establish the target, inspect references and prepare one documented image request.
---

Run from the artwork repository root. Read AGENTS.md in full. No image call is implied by documentation, testing or renderer work.

1. Identify the trainer ID, pose, face, revision and single requested change. Run `node .agents/skills/avatar-review/check.mjs audit ID` with the actual ID. For a new trainer establish the record using production/README.md before auditing. Read the gate output. Work on the earliest incomplete stage. Preserve every approved original. If a decision exists, verify the source and matching digest before recording it. Never infer approval from a successful build.
2. Before **each call**, including retries, read production/README.md and all eight guides it links, PRODUCTION.md, PAINTING.md, FIT-CHECKS.md and references/PTCG-Academy-Art-Style-Guide.md. Open the approved nine, target, Revision 11 assembled, plain and bare, current composite and rejected comparison at full size as specified in AGENTS.md. Compare silhouette, expression, light, ink and grain. Use the rejected study only as negative evidence.
Before step 3 follow production/ANATOMICAL-REGISTRATION.md and production/POSE-FIRST.md. Verify the current overlay before generating or scaling any component.
3. Copy brief.example.json to a unique attempt file. Follow production/PROMPT-TEMPLATE.md and PRODUCTION.md. Record landmarks, owned pixels, forbidden inclusions, occlusion, materials, compatible IDs, one negative example and a measurable acceptance test. Run `node prepare-prompt.mjs PATH_TO_BRIEF`. Inspect the generated text. Stop on missing inputs or conflicts.
4. Supply that complete prompt and the required images from AGENTS.md, including the approved master and untrimmed base for layers. Preserve the pose and asymmetric shoulders. Save the actual prompt, inputs, provenance, output and verdict even on failure. Compare the full bust and close-ups. Start again at step 1 for another call.
5. Follow $avatar-fitting for component work and $avatar-review before presenting results. A master requiring a decision may be shown as a master only. Keep experiments separate from production.

### Stage C for every pose

Read production/UNDERPAINTING.md. Distinguish garment edges from body landmarks. Use the actual pose's foundation/anatomy.png and anatomy.json. Require the three matching views in studies/22C/README.md and a digest-bound user decision before alternate art. Inspect rear collar, body and front fabric separately. Reject imported pose parts, skin in clothing, baked equipment, tiled fills or per-outfit neck changes. A legacy validator pass cannot approve this stage.

## Independent components

Apply production/FEATURE-SEPARATION.md before each component prompt, build and evaluation. It supersedes historical pixel matching. Require full hidden contours, independent sources, stable anatomy, protected pixel tests and removal evidence. For Woodland run studies/22D/README.md. Pending slots block artistic submission even when the historical tests pass.
