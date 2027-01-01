# Krita interchange and automated fit checks

The current scope covers tools only. Use the [README checks](README.md) with ephemeral buffers. Artwork and registration still need separate approvals. The legacy Mira launcher and its job files are retired.

## From Krita to the fitting desk

In Krita 5 with Python and PyQt5, open a saved KRA. Use little-endian RGBA U8 with the default sRGB-elle-V2-srgbtrc.icc profile. Use normal blending and 100% opacity at the exported roots. Flatten effects inside self-contained groups using Krita's projection. Avoid pass-through groups, inherited alpha and effects that depend on siblings. Keep the editable original.

Use exact top-level paint layer or group names. Other top-level items are ignored unless they use the reserved studio prefix. Replace KEY with a unique lowercase identifier starting with a letter and containing up to 64 letters, digits, underscores or hyphens.

| Name | Output |
|---|---|
| `doll` | Required locked base, always visible in the editor |
| `studio.rear.KEY` | Component behind doll |
| `studio.front.KEY` | Component over doll |
| `studio.cut.KEY` | Optional white-keeps visibility mask, enabled |
| `studio.a.KEY`, `studio.b.KEY` | Optional white-selects dye masks, initially disabled |

Split a crossing into distinct rear and front keys. Components retain their visibility and bottom-to-top order within each depth. Put grayscale masks in separate groups, hidden in the painting. Exported mask settings are independent of group visibility.

In Tools → Scripts → Scripter, open and run [krita_bridge.py](tools/krita_bridge.py). Choose a writable parent outside the repository and select the original approved doll PNG. The bridge compares the locked projection against every decoded BGRA byte before copying the original file unchanged. Re-encoding identical pixels changes the file digest and breaks binding. For scripted exports pass original=path to export_document. The script creates a new portrait-studio-export directory with full-canvas PNGs, SHA-256 manifest and version 2 project.json. It refuses existing output. Keep separate revision folders. Register production inputs and outputs under [review rules](REVIEW.md) before use.

Open project.json in the [fitting desk](AUTHORING.md). This initializes a new project with identity placement and no landmarks. For revisions to an existing draft use Reload source PNG and update affected masks in the saved fit. Preserve the approved doll and map. Recheck all changed contacts.

## Independent profile
Use [Visual fit profiles](AUTHORING.md#visual-fit-profiles) to author these checks on the canvas. The exported JSON is directly accepted by fit_batch.py. Preserve the editable project separately.

Keep a separate JSON profile per reviewed pose and stack. Pin the actual doll PNG digest from manifest.json and the reviewed points array. List every project layer in saved array order. The example below is illustrative. Replace the digest and measurements before use.

```json
{
  "doll_sha256": "<reviewed PNG SHA-256>",
  "points": [{"name": "pin", "x": 2, "y": 3}],
  "layers": [{
    "name": "studio.front.sample.png",
    "behind": false,
    "visible": true,
    "limits_px": {"pin": 0.5},
    "regions": [[0, 0, 4, 6, 250, 255], [4, 0, 5, 6, 0, 0]]
  }]
}
```

Every part needs at least one measured contact and one region. Give each saved contact a maximum native pixel error. Include independent inspection points beyond the alignment pair. Each rectangle gives left, top, width, height, minimum alpha and maximum alpha inclusive. Check coverage and clearance on both sides of seams. Account for antialiasing. Define these limits before assessing a candidate.

After the README setup, run from the repository root with a fresh output path.

```sh
/tmp/portrait-fit/bin/python portrait-studio/tools/fit_batch.py fitted.json profile.json /tmp/review-001
```

The command opens a loopback server, drives the same editor in headless Chromium and exports the visible assembly plus every isolated layer, including hidden options. OpenCV checks transformed contacts and isolated alpha regions. Success publishes assembly.png, numbered layers and fit.json with source and output digests. Fit failures print a JSON report and exit nonzero. Invalid jobs and existing destinations also stop the command. No partial folder is published. Check the final assembly visually for style, anatomy, depth interactions and defects outside sampled regions.

## Combination review

Run the batch command with a second fresh directory for evidence. The same [README environment](README.md) runs both modes.

```sh
/tmp/portrait-fit/bin/python portrait-studio/tools/fit_batch.py fitted.json profile.json /tmp/fit-001 --review /tmp/review-001
```

Default review includes the bare doll, saved visibility, every single part, pair and triple, and the complete stack. Repeated selections run once. Hidden options participate. Use targeted cases for mutually exclusive options and when the default singles, pairs, triples and doll exceed 512 cases.

Add an optional top-level `combinations` array to the independent profile. This replaces the generated cases while retaining doll-only and saved visibility checks. Such profiles require `--review`. Each list uses exact component names. Project order determines depth. Example fragment for a two-part stack with a required visible patch and a covered patch on the lower part

```json
{
  "combinations": [
    {"layers": ["lower.png"]},
    {"layers": ["lower.png", "upper.png"], "visible": [
      {"layer": "lower.png", "region": [0, 0, 4, 6, 250, 255]},
      {"layer": "lower.png", "region": [4, 0, 5, 6, 0, 0]}
    ]}
  ]
}
```

The six values are x, y, width, height, minimum and maximum visible alpha in native pixels. Effective alpha accounts for every nearer layer including the doll. A completely hidden part can be intentional. Require visibility explicitly where needed.

The real editor renders each case without altering the saved choices. A separate source-over calculation uses isolated exports and profile depth. It allows one premultiplied channel unit per draw for rounding. The saved stack must match the ordinary export exactly. Rendering the doll again must restore the original PNG.

- `parts-*.png` and `stacks-*.png` show numbered light/dark review tiles, twelve per page. Read full names and failures in `review.json`. A sheet pass covers the indicated technical checks only.
- `layer-*.png` in the review directory shows isolated diagnostics with cyan gaps, pink excess and gold failed targets. `case-*.png` is the clean native combination. `errors-*.png` highlights failing stack pixels in pink.
- A completed review preserves evidence on fit failure, exits nonzero and leaves the fitted destination unpublished. Invalid input or an interrupted render can stop before review generation. Keep review output separate from production inputs. Check native details before making an artistic decision.
