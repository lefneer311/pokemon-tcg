---
name: avatar-registration
description: Use for anatomical mapping, calibration, anchor review and pose registration.
---

Start at the repository root. Read AGENTS.md and quality/README.md.

Read production/ANATOMICAL-REGISTRATION.md and follow $avatar-fitting steps 1–2. Check the full-size painting against its overlay, including mirror, ear visibility, shoulder slope and pose-specific anchors in quality/contracts.json. Run node quality/regression.mjs. Save landmarks, inferred points and overlay. Block missing anchors or unverified anatomy. Hand off to $avatar-fitting for isolation.

### Stage C for every pose

Read production/UNDERPAINTING.md. Distinguish garment edges from body landmarks. Use the actual pose's foundation/anatomy.png and anatomy.json. Require the three matching views in studies/22C/README.md and a digest-bound user decision before alternate art. Inspect rear collar, body and front fabric separately. Reject imported pose parts, skin in clothing, baked equipment, tiled fills or per-outfit neck changes. A legacy validator pass cannot approve this stage.

Before any torso or clothing work follow the Torso projection section of production/ANATOMICAL-REGISTRATION.md. Require shoulder and armhole guides and a three-point sternum line. Inspect each body profile independently, including strap foreshortening and garment folds.
