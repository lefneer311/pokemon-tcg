---
name: avatar-fitting
description: Use when registering, fitting, recoloring or debugging avatar layers, masks, pose landmarks, mirror controls or the portrait renderer. Reproduce defects and test affected combinations.
---

Read AGENTS.md, FIT-CHECKS.md, production/README.md and the linked stage guides. Run commands from the repository root. Follow $avatar-artwork before any image call.

1. Run `node .agents/skills/avatar-review/check.mjs audit ID`. Record the exact failing preset, colors, pose, orientation and build. Preserve the failed render. Reproduce it before changing anything. Record the defect and its regression test in FIT-CHECKS.md.
2. Follow A–F in the validator's order. Freeze the approved master. For B, overlay skull and hairline contours, both pupils, corners, lids, brow ends and peaks, bridge, nose tip, nostrils, mouth corners, lip center, jaw and chin, ear roots, canals, lobes, piercings, neck boundaries, clavicles and unequal shoulder heights. Check with calibration at zero and after reset. Record visible and occluded anchors separately for each face and pose. Keep the scene fixed when mirroring.
3. For C inspect the uncovered foundation. For D inspect each transparent layer alone on black, white and contrasting backgrounds, then remove it from the assembly. Eyes own lids and lashes only alongside the eye itself. Brows own no skin. Hair owns no brows, ear or neck. Jewelry owns no ear. Frames own no eye. Clothing owns no neck. Check coverage beneath every removal. For E follow production/FEATURE-SEPARATION.md and run every omission and protected pixel check.
4. For F map every catalog choice to compatible pose artwork. Preserve ink, light and shadow through extreme independent color changes. Inspect separate braid tie, rear hair and both garment colors. Check lens centers, bridge, hinges, temple contact and hidden arm separately. Use pose-specific artwork when fitting would distort anatomy.
5. Render all directly interacting pairs and pairwise coverage elsewhere. Save labeled sheets of foundation, isolated parts, expressions, front × rear hair, hats × hair, frames × eyes, earrings × ears, wardrobe × hair and accessories, high-contrast pigments and mirrors. Check 1024, 512, 256 and circular 96 px output beside the NPC and in the versus layout. Record actual combinations, exclusions and omissions.
6. Add a measurable test wherever possible. Demonstrate failure on the old case for the expected reason and success on the new one. Run applicable tests from FIT-CHECKS.md. For Woodland 20 use studies/20/README.md and a separate proof output when testing other builds. Inspect every sheet. Return failures to their source stage. Continue with $avatar-review.

### Stage C for every pose

Read production/UNDERPAINTING.md. Distinguish garment edges from body landmarks. Use the actual pose's foundation/anatomy.png and anatomy.json. Require the three matching views in studies/22C/README.md and a digest-bound user decision before alternate art. Inspect rear collar, body and front fabric separately. Reject imported pose parts, skin in clothing, baked equipment, tiled fills or per-outfit neck changes. A legacy validator pass cannot approve this stage.
