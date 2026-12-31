# Portrait quality tools

From the artwork branch root use Node 24, ImageMagick 6, GNU coreutils, tar, Playwright and Chromium. The [workflow](../.github/workflows/avatar-quality.yml) lists installation steps. Set CHROMIUM to the browser executable if outside /usr/bin/chromium.

    node quality/package-test.mjs
    node quality/regression.mjs && node quality/report.cjs

Open reports/inspect.html or reports/review.html locally. They work offline. Generated files stay outside Git. The Avatar quality workflow publishes an inspection artifact for branch pushes and pull requests. Only use artifacts from a successful run. GitHub branch protection and manual dispatch availability depend on repository settings and the default branch.

## What gets checked

- [catalog.mjs](../catalog.mjs) owns selectable IDs and profile defaults. [contracts.json](contracts.json) adds required landmarks, material ownership and forbidden sample regions by category. Asterisk means each visible ear. Add a category in both places. New options automatically enter every profile column of reports/matrix.json. Register their full-canvas PNGs in trainers/ID/alternatives.json using the production record format. Missing means no production registration, even when a study has a prototype. Registered means basic file and region checks passed. Approval is separate.
- [contracts.mjs](contracts.mjs) samples small landmark-centered regions at 1024 px. Alpha above 16 in a forbidden sample blocks review. Masks shared by multiple categories use common exclusions. The uncovered skin mask intentionally extends beneath the removable features. Inspect skin edges, inferred points, transparency and the rest of each silhouette manually. Calibrate the pose before relying on samples.
- [defects.json](defects.json) records ID, defect, reproduction settings, expected result, test or checklist and control revision or manual status. Retain failed controls. Measurable cases require an assertion that fails for the expected reason on the old build. Manual entries require recorded visual inspection before approval.
- The development job checks frozen references, registration, Woodland 19 failures and a fresh build of 20, laboratory calibration, synthetic failures, and trainer audits. Missing options and approvals are permitted while work is in progress. Production review and packaging are stricter. Follow [the lifecycle](../production/README.md).
- The interactive renderer adapter currently targets Woodland 20 and loads 19 for synchronized fitting comparisons. Add an adapter and a failing fixture when bringing another pose into the workshop. Use the top selectors for modes and native sources. Mask bright regions show coverage over a dim portrait. Difference compares foreground RGBA against the master. Collision samples brow changes when toggling eyes. Cycle walks individual options. Contrast resets to a stress palette. Capture defect saves settings, offsets and PNG data in one JSON file.
- The report includes named combinations and a deterministic pairwise covering set across the workshop selectors. reports/scenarios.json preserves settings in order, alternating normal and mirrored. These renders require visual judgment. Never treat historical trainer notes as approval of the current artifact.

## Offline packages

After the review and approval process, promote only with authorization. Preserve the digest directory and its READY marker. A second promotion cannot replace it. From a fresh output directory run the following with the approved ID.

    node production/validate.mjs ID --release
    node production/validate.mjs ID --package

Packaging checks current signatures and content against the promoted copy. It creates reports/packages/ID-DIGEST.tgz and its adjacent .sha256 file. Preserve the printed manifest SHA256 separately in trusted release records. Only registered runtime files, READY and the schema 1 manifest ship. The manifest contains relative paths and SHA256 hashes. Keep older versions intact. Before using a previous version verify its archive against the saved checksum, extract into an empty staging directory and run the verifier with the original manifest hash.

    cd reports/packages
    sha256sum -c ID-DIGEST.sha256
    mkdir staging
    tar -xzf ID-DIGEST.tgz -C staging
    node ../../quality/verify.mjs staging/ID-DIGEST TRUSTED_MANIFEST_SHA256

The synthetic package test verifies two retained versions, rejection of duplicate outputs and tamper detection. No server switch, deployment or TrueNAS configuration is performed.
