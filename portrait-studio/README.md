# Painted player portraits

This is a new production line for original player artwork. The working Story Mode editor stays available. Start with a finished illustration. Keep the playable editor untouched.

## Start here

**01A · Illustration review.** [Relaxed forward portrait](reviews/forward.md) pending. Sol and Tavi are rejected. No geometry or components until explicit approval.

From the repository root with the project's Node version, run

```sh
node portrait-studio/check.mjs
node --test portrait-studio/check.test.mjs
```

The first checks catalog structure, registered file integrity and declared lineage. The second exercises synthetic failure cases. Neither command draws a portrait. Review [the production plan](PLAN.md), [the review instructions](REVIEW.md) and [the Academy text guide](../docs/PTCG-Academy-Art-Style-Guide.md) §§1, 3–5, 8 and 10. Use its written style and scoring guidance. Begin with fresh studio examples, without importing any images from the guide or game.

### Current work order

Create one original eye-level portrait, relaxed and facing the viewer, on transparent ground. Use the supplied plum-coat portrait as inspiration for posture and finish. Show the full illustration and wait. Revisions stay at 01A until the user accepts the specific image. Follow PLAN for later work.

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
