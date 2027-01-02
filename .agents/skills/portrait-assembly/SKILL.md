---
name: portrait-assembly
description: Use for the offline avatar compositor, layer order, selection model, palette swaps, clipping, depth, mirroring or export.
---

# Doll-first assembly

Read AGENTS.md and portrait-studio/{README,PLAN,FIT,REVIEW}.md. Follow the current scope and run the README checks.

During tooling use transient synthetic data. Keep the doll immutable in native coordinates. Draw original draft pixels with saved pivot, scale, clockwise angle and depth on every update. Keep landmarks and selection UI out of exports. Check independent visibility, behind/in-front relationships, pivot stability, undo and round trip. For production use approved fitted layers, material masks, explicit depth and stable IDs. No runtime cross-pose fitting or silent fallback.

Follow portrait-studio/WORKFLOW.md stages 14–22. Export guide-free matched evidence, omissions, all supported stacks, expression and eye matrices and real reduced views. Report expected versus rendered IDs and exclusion reasons. Preserve the prior revision and invalidate dependent comparisons on rollback.
