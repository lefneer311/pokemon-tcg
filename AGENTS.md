# Mandatory instructions for every avatar artwork prompt
## Repository skills

For avatar tasks read the relevant SKILL.md files below even if automatic discovery is unavailable. Follow each applicable step in order. Start at fitting for renderer-only work or review for an evaluation. Repeat the artwork skill before every image request.

- [$avatar-artwork](.agents/skills/avatar-artwork/SKILL.md) prepares references and a fresh prompt.
- [$avatar-registration](.agents/skills/avatar-registration/SKILL.md) Use for anatomical mapping, calibration, anchor review and pose registration.
- [$avatar-regression](.agents/skills/avatar-regression/SKILL.md) Use for avatar defects, component swaps, regression testing or changes to the registry.
- [$avatar-inspection](.agents/skills/avatar-inspection/SKILL.md) Use for inspection studio, proof sheets, layer comparisons and visual evidence.
- [$avatar-release](.agents/skills/avatar-release/SKILL.md) Use for verifying, packaging or checking rollback of an approved avatar library.
- [$avatar-fitting](.agents/skills/avatar-fitting/SKILL.md) registers components and tests combinations.
- [$avatar-review](.agents/skills/avatar-review/SKILL.md) checks evidence, artistic quality and release eligibility.


Before each image call or retry read every guide linked in [production](production/README.md). Run the lifecycle audit for the target and address the earliest incomplete stage. Only promote through the documented release command.
Before every artwork request, open all three frozen Revision 11 portraits at full size in [approved-11](references/approved-11/). Attach assembled.png, plain.png and bare.png to every prompt alongside the approved nine. Preserve the painted expression and spacing. Follow [Revision 12 calibration](studies/lab-12/README.md) for registration. Never overwrite these originals.

This applies to every person or agent generating, editing, inpainting, separating or revising artwork anywhere on this branch, including experiments, retries and individual parts of a batch. A new image request starts a new review. Never carry forward a prior sign-off.

## Before each image call

1. Read the current [Academy guide](references/PTCG-Academy-Art-Style-Guide.md), [painting guide](PAINTING.md), [production rules](PRODUCTION.md) and [entire fitting checklist](FIT-CHECKS.md), including the scoring and rejection criteria. Open the [approved nine](references/nine-portraits.png), the relevant portrait at full size, the [rejected comparison](references/rejected-v9.png) and the current assembled target. Reading filenames or a summary is insufficient.
2. Follow [the prompt procedure](PRODUCTION.md#one-record-per-image-request). Complete a fresh brief and run `node prepare-prompt.mjs path/to/brief.json` **before** each call. Inspect the resulting prompt. Supply its full text, the approved reference images and current registration artwork to the image tool. Identify any failure example as negative evidence. Never use the revision 9 output as the style target.
3. If references, registration or instructions are missing or conflict, resolve the discrepancy before generating. For a new master use the full approved portrait as the registration reference. Do not invent unseen anatomy or reuse a rejected fitting. Keep the scope to a single forward study until the user approves the assembled result.

## After each call

Record the actual prompt, references, provenance and verdict, even for a rejection. Compare the full bust and features separately. Run the review in PRODUCTION.md and FIT-CHECKS.md. Save actual studio renders and report failures, omissions and combinations tested. Add every new defect to the checklist with a reproducible visual check and an automated regression where measurable. A passing test suite never grants visual approval.

Keep candidates, studio and tests on artwork/avatars. Do not replace an approved layer, expand production, update TrueNAS or promote a painting to the game without user approval. A documentation or renderer change alone does not authorize image generation.

## Mandatory foundation review for every pose

Apply production/UNDERPAINTING.md before commissioning any interchangeable component. Follow the three-image review in studies/22C/README.md. Master approval, a passing historical stack and approval of a color treatment are separate from foundation approval. No cross-pose painted substitutes in any category.

## Independent components

Apply production/FEATURE-SEPARATION.md before each component prompt, build and evaluation. It supersedes historical pixel matching. Require full hidden contours, independent sources, stable anatomy, protected pixel tests and removal evidence. For Woodland run studies/22D/README.md. Pending slots block artistic submission even when the historical tests pass.
