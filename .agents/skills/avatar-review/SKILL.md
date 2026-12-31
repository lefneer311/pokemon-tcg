---
name: avatar-review
description: Use to evaluate avatar revisions, verify regression evidence, prepare artistic review submissions, or check release eligibility. Keeps technical checks, artistic judgment and explicit approval separate.
---

Read AGENTS.md, PRODUCTION.md, FIT-CHECKS.md and production/README.md. From the repository root replace ID with the trainer directory name. Run `node .agents/skills/avatar-review/check.mjs audit ID` for progress only.

1. Require $avatar-fitting evidence for the exact candidate. Inspect full-size exports and thumbnails. Log each tested combination, command, expected and actual outcome, failed control, unresolved defect and evidence path in trainers/ID/validation/review.md. Missing evidence stays pending.
2. Compare with the approved painting, laboratory control and NPC. Record Academy §10 scores and visible reasons per PRODUCTION.md. Also score anatomy /20, expression /15, painted linework /15, lighting /15, integration /15, hair and clothing /10 and reference fidelity /10. Require 95/100 and the Academy minimum with its mandatory full marks. Any visible defect blocks submission. Do not invent scores or attestations.
3. Run `node .agents/skills/avatar-review/check.mjs review ID` after saving evidence. On failure report the earliest blocker and continue permitted corrections. For a passing packet report the digest, actual coverage, limitations and proof paths. Only present a complete candidate for final artistic approval after technical and internal visual review. Distinguish a requested interim study or master decision from final approval.
4. Verify human visualReview and explicit userApproval against the exact digest and source decisions per production/README.md. Recheck after any change. Run `node .agents/skills/avatar-review/check.mjs release ID`. Only with explicit promotion authorization use `node production/validate.mjs ID --promote` and verify READY. Keep game deployment separate.

### Stage C for every pose

Read production/UNDERPAINTING.md. Distinguish garment edges from body landmarks. Use the actual pose's foundation/anatomy.png and anatomy.json. Require the three matching views in studies/22C/README.md and a digest-bound user decision before alternate art. Inspect rear collar, body and front fabric separately. Reject imported pose parts, skin in clothing, baked equipment, tiled fills or per-outfit neck changes. A legacy validator pass cannot approve this stage.

## Independent components

Apply production/FEATURE-SEPARATION.md before each component prompt, build and evaluation. It supersedes historical pixel matching. Require full hidden contours, independent sources, stable anatomy, protected pixel tests and removal evidence. For Woodland run studies/22D/README.md. Pending slots block artistic submission even when the historical tests pass.
