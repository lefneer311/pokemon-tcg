# Painted player portraits

This is a new production line for original player artwork. The working Story Mode editor stays available. The first deliverable is a new pose construction with interchangeable sketches. No earlier player painting is a reference or a target for pixel matching.

## Start here

**Current milestone · 01 / construction review pending.** [Tavi evidence and open issues](reviews/01.md) now includes R3. Review the turned torso, tee, detachable jacket, ear and braid in the [new study](assets/three-quarter/pilot/tavi/study3.png). Earlier studies superseded. No paint approved.

From the repository root with the project's Node version, run

```sh
node portrait-studio/check.mjs
node --test portrait-studio/check.test.mjs
```

The first checks catalog structure, registered file integrity and declared lineage. The second exercises synthetic failure cases. Neither command draws a portrait. Review [the production plan](PLAN.md), [the review instructions](REVIEW.md) and [the Academy text guide](../docs/PTCG-Academy-Art-Style-Guide.md) §§1, 3–5, 8 and 10. Use its written style and scoring guidance. Begin with fresh studio examples, without importing any images from the guide or game.

### First work order to give an agent

> Work on feature/painted-avatars. Follow AGENTS.md and the portrait-pose and portrait-review instructions. Complete milestone 01 only. Construct a new original player in a mild three-quarter view on a blank 1024-square canvas. Establish a fresh ink and color sample, a registered skull and clothed bust, named landmarks, boundary curves and visibility masks. Draw a short fringe and a swept fringe, a complete pair of brows, a clean shoulder with an open collar, and a shoulder-crossing braid as independent rough layers. Show the assembled sketch, the uncovered foundation, the guide overlay, both fringe swaps and the braid removed at the same scale. Record editable sources, reference lineage and outstanding defects. Run the checks and submit the evidence for design review. Stop before final paint, bulk generation or game integration. If the tooling cannot draw registered layers, identify the exact missing drawing and provide the construction work that can be completed. Never substitute a flattened portrait.

## What lives here

| Location | Purpose |
|---|---|
| [catalog.json](catalog.json) | Proposed views, minimum and maximum choices, material controls and test states |
| [assets.json](assets.json) | Every studio art file, including work in progress, listed with local lineage and SHA-256 |
| `assets/<view>/<family>/<id>/` | Editable drawing, guides, part exports and review images. Shared swatches and scenery can use `assets/shared/`. |
| `reviews/<milestone>.md` | Decisions, generation details, defects and review links. Keep artwork itself under assets. |
| [check.mjs](check.mjs) | Registry checks and reusable behavioral assertions for the future renderer |

## Project boundary

Use original, newly authored layers from this studio. Begin a new session without old images or prompts. A new branch shares Git history with its base. The independent input set is the studio registry. Do not scan the repository, downloads, saved files, remote branches or local caches to discover art. Load just the IDs declared for the current job. No silent fallback. Keep previews offline and outside the game's public folder.

Source branch at creation was `feature/story-mode` at `c0f6042ebcab938d4b4b4d8648f0c88e342619a5`. The inherited vector editor, background images, gallery material and compatibility keys are game dependencies only. No game files need to change to complete this study.
