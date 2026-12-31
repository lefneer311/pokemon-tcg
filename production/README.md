# Portrait lifecycle

Read all eight guides before each artwork call, including retries. Complete the existing AGENTS.md reference review and use [the prompt template](PROMPT-TEMPLATE.md).

1. [A · Master painting](MASTER-PAINTING.md). Record the master and its approval separately.
2. [B · Anatomical registration](ANATOMICAL-REGISTRATION.md). Check the overlay against the actual painting.
3. [C · Underpainting](UNDERPAINTING.md). Require the three views and separate foundation approval before component generation. Historical validation of a dressed base does not satisfy this decision.
4. [D · Original layers and E · Exact reassembly](FEATURE-SEPARATION.md). Compare the full RGBA stack.
5. [F · Alternate artwork](INTERCHANGEABLE-ARTWORK.md) and [material masks](MATERIAL-MASKS.md). Fit every catalog ID.
6. [Visual acceptance](VISUAL-ACCEPTANCE.md). Complete the review evidence, human inspection, explicit user approval and production release in order.

## Commands

Run from the branch root with Node and ImageMagick 6. Use the trainer directory name as ID. The offline study tests also require Playwright and Chromium.

- `node production/validate.mjs woodland` reports all outstanding gates. Audit mode permits incomplete work.
- `node production/validate.mjs woodland --review` exits unsuccessfully until the review packet is complete. It prints a digest identifying the exact files.
- `node production/validate.mjs woodland --release` also requires both final approvals.
- `node production/validate.mjs woodland --promote` applies the release checks before copying only registered runtime assets and approval metadata to avatars/approved/ID/DIGEST. Only directories with READY are complete. Do not copy files there by hand. The game remains a separate deployment.

## Record format

Use trainers/woodland as a working example. Start each approval field as null. Record an actual decision with approved set to true, by, date, evidence (review or message reference) and digest. Use masterSHA256 for masterApproval. Use the candidate digest for visualReview and userApproval. A changed file requires renewed approval. These are human attestations and must be verified against their source.

Use a JSON array of relative PNG paths for stack.json. Required original parts are near-eye, far-eye, near-brow, far-brow, nose, smile, front-hair and back-hair. Use an object such as `{"hair":{"Part":"layers/part.png"}}` for alternatives.json, extending it to every catalog choice. Add supported materials to masks/. Registration and review evidence use 1024 square PNGs except the 1200 square removals sheet and 96 square thumbnail. The validator lists the mandatory names. Inspect individual exports at native size before approving a sheet.
