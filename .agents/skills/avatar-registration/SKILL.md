---
name: avatar-registration
description: Use for anatomical mapping, calibration, anchor review and pose registration.
---

Start at the repository root. Read AGENTS.md and quality/README.md.

Read production/ANATOMICAL-REGISTRATION.md and follow $avatar-fitting steps 1–2. Check the full-size painting against its overlay, including mirror, ear visibility, shoulder slope and pose-specific anchors in quality/contracts.json. Run node quality/regression.mjs. Save landmarks, inferred points and overlay. Block missing anchors or unverified anatomy. Hand off to $avatar-fitting for isolation.
