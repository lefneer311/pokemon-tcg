---
name: avatar-regression
description: Use for avatar defects, component swaps, regression testing or changes to the registry.
---

Start at the repository root. Read AGENTS.md and quality/README.md.

Follow $avatar-fitting. Register the failed preset and expected result in quality/defects.json. Add a negative control and passing candidate check to quality/regression.mjs. Run node quality/regression.mjs and node quality/package-test.mjs. Inspect reports/matrix.json. Report missing IDs, invalid layers and manual-only cases separately. Stop on unexpected control success or candidate failure. Continue with $avatar-inspection.

## Independent components

Apply production/FEATURE-SEPARATION.md before each component prompt, build and evaluation. It supersedes historical pixel matching. Require full hidden contours, independent sources, stable anatomy, protected pixel tests and removal evidence. For Woodland run studies/22D/README.md. Pending slots block artistic submission even when the historical tests pass.
