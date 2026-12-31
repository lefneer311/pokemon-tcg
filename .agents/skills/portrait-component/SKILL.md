---
name: portrait-component
description: Use before any player component drawing, image generation, in-place edit, material separation, mask, export or retry.
---

# Draw a component in context

**01A takes precedence.** Do not begin this work until the user approves the specific finished illustration. Use that approved reference for fit, drawing each hidden surface independently.


Read AGENTS.md, the handoff and the relevant row of portrait-studio/PLAN.md. Check the registry and milestone. Use only approved illustration inputs for painted raster fit studies. For finished work verify the design decision and source revision. Missing guides go to portrait-pose.

1. Record the choice, view, depth pieces, materials, controls it may affect, prohibited regions and two contrasting neighbors. List the exact local inputs before any tool call that produces art.
2. Lock the pose. Draw on a new group with neighbors visible at their real coordinates. Hide the neighbors and complete covered edges. Inspect with the most revealing neighbor and again with maximum overlap.
3. For generation use the approved portrait and written fit measurements. Exclude vector roughs and rendered guides. Request one part. Exclude anatomy, adjacent ink, other features and any background from the output. Treat a flattened or drifting result as a rejected candidate. If precise registration is unavailable, return a drawing brief with the missing boundaries. Do not cut parts from the flattened result.
4. Separate ink, pigment, shadow and recolorable materials. Preserve the named source and export only the selected group on the common canvas. Inspect edges against light and dark.
5. Register each result and its actual inputs. Use portrait-assembly for preview and portrait-review for the verdict. On retry, repair the owning layer. Never compensate by touching an unrelated asset.

Follow portrait-studio/REVIEW.md § Fixed registration and the current README approval gate. Work in native raster coordinates. Never transform parts to fit. Preserve approved pixels and proportions. Only layering and reversible occlusion masks may change after approval. Use separate depth pieces for changing overlaps and verify the approved assembly returns when the neighbor is removed.

Follow portrait-studio/FIT.md. Assign one visible owner per contour. Inspect both sides of the collar contact and the complete arm with neighbors toggled. Test internal RGB edges as well as coverage.
