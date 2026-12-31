---
name: portrait-review
description: Use for player avatar regression tests, rendered evidence, milestone handoff, artistic review and recording a real approval or rejection.
---

# Verify a submission

**01A takes precedence.** Review the whole portrait per REVIEW.md and run the two handoff checks. Wait for explicit image approval. Defer all component evidence and swaps until later milestones.


Read AGENTS.md and portrait-studio/REVIEW.md. Identify the current milestone and what the studio actually renders.

1. Run both commands in portrait-studio/README.md. Check provenance against source files and actual tool inputs. A passing registry cannot detect false declarations or hidden dependencies inside an editable file.
2. Run the milestone-specific swaps in the actual preview whenever available. Record configuration IDs, changed areas, traces, isolated layers and visible failures. Count planned and rendered cases separately. An empty registry or synthetic suite provides no artistic evidence.
3. Inspect near/far perspective, identity, exposed joins, eyebrow tails, collar, compressed hair, color continuity, cast shadows and small-size readability. Compare at matched head scale. Verify the tests fail on a controlled broken copy.
4. Report technical results, your visual assessment, unresolved work and the next smallest action separately. Cite the actual reviewer decision before recording approval. Keep future tasks and rejected artwork out of approved inputs. Update the milestone handoff with evidence only.

Follow portrait-studio/REVIEW.md § Fixed registration and the current README approval gate. Work in native raster coordinates. Never transform parts to fit. Preserve approved pixels and proportions. Only layering and reversible occlusion masks may change after approval. Use separate depth pieces for changing overlaps and verify the approved assembly returns when the neighbor is removed.

Follow portrait-studio/FIT.md. Assign one visible owner per contour. Inspect both sides of the collar contact and the complete arm with neighbors toggled. Test internal RGB edges as well as coverage.
