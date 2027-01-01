# Painted player portraits

This is a new production line for original player artwork. The working Story Mode editor stays available. Start with a finished illustration. Keep the playable editor untouched.

## Start here

**01B · Coat fit approved.** Preserve the shirt at 31e5e14, vest at 51b78e4 and [both revised coat fits](reviews/coat.md#far-collar-correction) at e828804 for layering and masking only. Use the [batch workflow](FIT.md#native-batch) to verify all four outfits. [Selected head](reviews/head.md#selected-head) replaces both earlier heads. [One-piece neck](reviews/single.md) awaits review. The user rejected the split neck and tone corrections. Keep head.mjs, neck.mjs and tone.mjs out of the active pipeline. Stop before adding features or hair. Full portrait fit remains pending before 02.

From the repository root with the project's Node version, run

```sh
node portrait-studio/check.mjs
node --test portrait-studio/check.test.mjs portrait-studio/fit.test.mjs portrait-studio/vest-fit.test.mjs
node portrait-studio/shirt.mjs
node portrait-studio/vest.mjs
node portrait-studio/coat.mjs
node portrait-studio/single.mjs
```

The first checks catalog structure, registered file integrity and declared lineage. The second exercises registry and shirt regressions. Neither command draws a portrait. Review [the production plan](PLAN.md), [the review instructions](REVIEW.md) and [the Academy text guide](../docs/PTCG-Academy-Art-Style-Guide.md) §§1, 3–5, 8 and 10. Use its written style and scoring guidance. Begin with fresh studio examples, without importing any images from the guide or game.

### Current work order

Compare individual raster paintings to the approved image at native scale. Check drape, shoulder slope and chest opening before expanding. Require assembled fit approval before 02. Historical proof.mjs and paint.mjs reference rejected studies. The vest check compares both on and off with the registered images. The third check requires ImageMagick 6 and verifies fixed registration and the shirt assembly. wash.mjs covers historical trials only.

## What lives here

| Location | Purpose |
|---|---|
| [catalog.json](catalog.json) | Proposed views, minimum and maximum choices, material controls and test states |
| [assets.json](assets.json) | Every studio art file, including work in progress, listed with local lineage and SHA-256 |
| `assets/<view>/<family>/<id>/` | Editable drawing, guides, part exports and review images. Shared swatches and scenery can use `assets/shared/`. |
| `reviews/<milestone>.md` | Decisions, generation details, defects and review links. Keep artwork itself under assets. |
| [check.mjs](check.mjs) | Registry checks and reusable behavioral assertions for the future renderer |

## Project boundary

Use original, newly authored layers from this studio. Exclude all rejected work. A new branch shares Git history with its base. The independent input set is the studio registry. Do not scan the repository, downloads, saved files, remote branches or local caches to discover art. Load just the IDs declared for the current job. No silent fallback. Keep previews offline and outside the game's public folder.

Source branch at creation was `feature/story-mode` at `c0f6042ebcab938d4b4b4d8648f0c88e342619a5`. The inherited vector editor, background images, gallery material and compatibility keys are game dependencies only. No game files need to change to complete this study.
