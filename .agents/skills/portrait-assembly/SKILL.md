---
name: portrait-assembly
description: Use for the offline avatar compositor, layer order, selection model, palette swaps, clipping, depth, mirroring or export.
---

# Assemble the registered pieces

**01A takes precedence.** Do not begin this work until the user approves the specific finished illustration. Use that approved reference for fit, drawing each hidden surface independently.


Read AGENTS.md, portrait-studio/PLAN.md and REVIEW.md. Run the registry check. Load only declared studio IDs for the exact view and family. Missing or rejected inputs must be reported. Keep unrelated game data outside the renderer.

1. Resolve each saved choice to an ordered group of depth pieces. Publish the actual owner-to-input trace including asset IDs, digests, masks and material choices. Keep owner names stable even if an option has several depth pieces.
2. Start from empty pixels each time. Use ordinary source-over and registered coordinates. Apply local clipping, skin-safe contact shadows and shared pigment ramps. Separate far and near glasses and braid segments where depth changes. No whole-image replacement, pixel patches or hidden asset switches.
3. Draw the subject separately from the scene. Mirror the subject only when allowed. Preserve transparent export and add independent controls for inspection, including off states, shadow suppression and select-one-layer views.
4. Return the raw RGBA frame and input trace alongside the preview. Verify a second independent stack from the same default-color exports. Test click-order independence, local changes and exposed surfaces with portrait-review.

Follow portrait-studio/REVIEW.md § Fixed registration and the current README approval gate. Work in native raster coordinates. Never transform parts to fit. Preserve approved pixels and proportions. Only layering and reversible occlusion masks may change after approval. Use separate depth pieces for changing overlaps and verify the approved assembly returns when the neighbor is removed.

Follow portrait-studio/FIT.md. Assign one visible owner per contour. Inspect both sides of the collar contact and the complete arm with neighbors toggled. Test internal RGB edges as well as coverage.
