# Portrait Studio

**[Trainer Studio showcase](reviews/atelier.md)** — download [Trainer-Studio.html](Trainer-Studio.html) or open `atelier.html` on the local studio server.

**[Sol · island astronomer](reviews/sol.md)** is a Trainer Studio review draft. See [Ren lessons](WORKFLOW.md#ren-lessons-for-every-new-collection) before starting a collection.

**[Ren · autonomous draft](reviews/ren.md)** is available in Trainer Studio. Choose Ren beside Noa.

**[Noa · autonomous draft](reviews/noa.md)** is ready for visual review in `player.html#noa`. Independent review remains pending.

**Gate 12 · [Lark retrospective](WORKFLOW.md#lark-replay)** returned to stage 3. The Stage 03 construction was rejected and removed. Registration remains open. Read the [production protocol](WORKFLOW.md) before beginning any run.

Read [milestones](PLAN.md), [fitting](FIT.md), [review](REVIEW.md) and the [Academy guide](../docs/PTCG-Academy-Art-Style-Guide.md) §§1, 3–5, 8 and 10. Use its written direction. See [local editor](AUTHORING.md) for launch, controls and limitations. See [Krita and batch validation](KRITA.md) for export conventions, fit profiles and combination review sheets.

See [production library](PRODUCTION.md) for frozen doll templates, compatible parts, attachment presets, Krita synchronization and revision decisions. The checks below include the synthetic production rehearsal.

Run from the repository root with Node 22+ and Python with Playwright and Chromium for the browser check.

```sh
node portrait-studio/check.mjs
node portrait-studio/workflow.mjs
node portrait-studio/expansion.mjs
node --test portrait-studio/*.test.mjs
python3 -m venv /tmp/portrait-fit
/tmp/portrait-fit/bin/pip install -r portrait-studio/tools/requirements.txt
STUDIO_PYTHON=/tmp/portrait-fit/bin/python /tmp/portrait-fit/bin/python portrait-studio/tools/browser_check.py
/tmp/portrait-fit/bin/python portrait-studio/tools/batch_check.py
/tmp/portrait-fit/bin/python portrait-studio/tools/sol_check.py
```

Registry checks cover historical files too. The catalog and its 108 pilot states are legacy test data, not current scope or a mandatory canvas size. No art generation, deployment or integration is part of these checks.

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
