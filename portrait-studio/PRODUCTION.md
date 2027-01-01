# Production library

The relaxed forward doll and registration passed Gates 01 and 02. Copy [relaxed-r1.json](assets/front/relaxed/library/templates/relaxed-r1.json) unchanged into the private library under templates/. Never store working revisions in the registered asset tree. See the [Gate 03 rehearsal](reviews/relaxed-03.md) and follow [registration and review](REVIEW.md) for every production input and output.

## Storage and templates

Run the Node 22+ command from the repository root. Choose a private, backed-up library directory outside the game and studio source tree. Each command uses the same directory. Use new output filenames. IDs accept lowercase letters, digits, dashes and underscores, starting with a letter or digit, up to 64 characters. Component names are exact layer filenames.

```sh
studio=portrait-studio/library.mjs
lib="$HOME/portrait-library"
node "$studio" "$lib" template pose-r1 mapped.json
node "$studio" "$lib" compose pose-r1 empty.json
node "$studio" "$lib" bind pose-r1 export/project.json bound.json
```

Use a reviewed doll with the complete [Gate 02 support map](FIT.md#required-support-map-for-every-new-doll-gate-02) from the [fitting desk](AUTHORING.md). New template creation checks both sides. Existing templates remain readable. The template saves its original PNG, native dimensions, points and paths without components. Use polygons for protected boundaries. Each attachment preset specifies which side of a boundary a part may occupy through its alpha rules. Include all needed contours before freezing. A changed map requires a new template ID and new fit review.

Open empty.json to start a project or bind a [Krita export](KRITA.md) with identical doll bytes. Binding rejects conflicting registration. The editor disables map changes and verifies the registration digest on open. The independent fit profile remains a separate reviewed file.

## Attachment presets and synchronization

```sh
node "$studio" "$lib" preset shirt-cut-r1 fitted.json studio.front.shirt.png
node "$studio" "$lib" apply shirt-cut-r1 bound.json studio.front.shirt.png placed.json
node "$studio" "$lib" sync placed.json revised-export synced.json
```

A preset captures pivot, placement, scale, rotation, mesh, depth, contact coordinates, tolerances and contour assignments for one template and source grid. Apply only to a draft with the same cut and source layout. Its own paint and masks remain intact. Recheck independent contacts and all hidden edges.

For a Krita revision, edit the saved master, rerun Scripter in a fresh folder, then sync the previous working project against that folder. This is an explicit file round trip. The tool verifies PNGs against the bridge manifest, matches every working layer by name and checks bounds and depth. Extra incoming layers are ignored. A changed locked source stops the operation. The existing fit, stack, visibility and masks survive. Append `--masks` to import revised mask pixels too. Existing per-channel controls are retained and omitted channels stay intact. Inspect revised paint before recording a revision.

## Catalog and decisions

```sh
node "$studio" "$lib" store shirt-r1 synced.json studio.front.shirt.png clothing shirt - high-neck
node "$studio" "$lib" list pose-r1 clothing shirt draft
/tmp/portrait-fit/bin/python portrait-studio/tools/fit_batch.py synced.json profile.json fitted-out --review evidence
```

Use the Python environment from the [README](README.md). The store arguments after the layer name are category, exclusive slot, optional parent revision and optional comma-separated incompatible slots. A dash skips the parent. Give separate depth pieces distinct slots. The list filters are template, category, slot and status. Omit trailing filters or use a dash as a wildcard. Listing reads metadata without decoding the catalog images.

After an explicit reviewer decision record exactly one outcome. Substitute the reviewer and decision reference. The approval command also requires a passing combination report for the exact saved project, including a case with this layer. A changed project needs its own report. Technical success alone never records approval.

```sh
node "$studio" "$lib" decide shirt-r1 approved "$reviewer" "$reference" evidence/review.json
node "$studio" "$lib" compose pose-r1 assembly.json shirt-r1
node "$studio" "$lib" fork pose-r1 editable.json shirt-r1
node "$studio" "$lib" store shirt-r2 changed.json studio.front.shirt.png clothing shirt shirt-r1 high-neck
node "$studio" "$lib" decide shirt-r2 rejected "$reviewer" "$reference"
```

Compose accepts approved revision IDs in bottom-to-top order within each depth. It checks template identity, unique layer names, slot collisions and exclusions in both directions. Always rerun combination review on new ensembles. Fork makes the first revision editable and accepts further approved neighbors. Keep the parent ID, family and slot when storing the next revision. Specify its exclusions explicitly. The older snapshot and decision remain unchanged.

The editor permits visibility comparisons while keeping approved fits locked. Files and decisions are create-only through the CLI. Digests detect accidental edits. They do not authenticate reviewers or secure a writable folder against deliberate tampering. Back up the entire library and retain the original projects, references and review folders separately.

## Rehearsal and performance

The README browser and batch checks exercise the CLI in temporary directories with synthetic pixels, a simulated Krita document and disposable decision records. They test template and preset reuse, conflict rejection, approval evidence, editor locks, source refresh, stale input rejection, revision history and reproducible assembly. No native painting is required. The rehearsal does not exercise Krita's interactive UI.

The editor coalesces drag redraws, caches stationary lower layers for one gesture and resamples only triangles affected by pin changes. Native exports use a fresh stack render. Full-size layers still require memory for decoded sources, surfaces and undo history. Benchmark with actual projects when artwork is authorized.
