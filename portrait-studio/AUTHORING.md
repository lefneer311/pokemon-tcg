# Local fitting desk

From the repository root run `node portrait-studio/serve.mjs` with Node 22+ and open http://127.0.0.1:4173/ on the same machine. Append a port number to change it. Stop with Ctrl+C. The server only serves the editor. Files are read in the browser and downloads are local. There is no autosave.

This prototype is for software testing until the anatomy and map gates pass. Use the [browser test](tools/browser_check.py) for synthetic inputs. The editor cannot grant approval or verify registry membership. Follow [review](REVIEW.md) before importing production files.

## Working with a draft

1. **New from doll PNG** sets the native canvas and locks the doll. Name a landmark, press **Add**, then click the doll. Repeat for attachment and independent inspection points.
2. **Import draft PNG** adds a separate source. Choose the layer in Components. Drag to move, or enter pivot coordinates. **Set pivot** changes the rotation center without moving the artwork. **Snap pivot to A** places that center on a landmark.
3. Choose distinct targets A and B. Press **Match two points** and click the corresponding features on the isolated draft in A then B order. This solves position, clockwise angle and uniform scale. Scale 1 means native size. For manual fitting, X and Y scale along source axes before rotation.
4. Choose a third target as A and use **Record contact for A** to click its counterpart. Check the error in native pixels as you adjust. The two solved points alone cannot establish fit. Inspect contours, perspective, lighting and occlusions at 100% with guides off.
5. Import separate front and rear pieces as needed. **Behind doll** selects the depth group. **Raise** and **Lower** reorder within it. Use visibility and opacity to inspect overlaps. Lock protects placement during editing and can be undone.
6. Keep editable paintings, curves and mask sources in Krita. Fit the exported groups using the surface controls below. Export each group to PNG with stable bounds. **Reload source PNG** keeps registration for equal dimensions. Recheck contacts whenever features move within those bounds.
7. **Save project** downloads version 2 JSON with embedded PNGs, landmarks, contacts, placement and stack state. Keep it private and version it alongside the editable sources. **Open project** restores the project. Undo history is session-only. **Export PNG** renders the current view at doll resolution without guides. Use **Isolate** for a single fitted piece. Check opacity and clipping before export.

## Independent measurements

Use a separate Python environment for OpenCV. From the repository root run the following with a saved project path.

```sh
python3 -m venv /tmp/portrait-fit
/tmp/portrait-fit/bin/pip install -r portrait-studio/tools/requirements.txt
/tmp/portrait-fit/bin/python portrait-studio/tools/measure_contacts.py /path/to/project.json
```

The report includes SHA-256 digests of source PNG bytes and distances from transformed contacts to named targets. A null maximum means no measurements. Compare source digests to the registry and use tolerances specific to the approved contact profile.

For the automated cross-check, use Python with Playwright and system Chromium or Playwright's Chromium. The following also verifies a deliberate three-pixel displacement with OpenCV.

```sh
STUDIO_PYTHON=/tmp/portrait-fit/bin/python python3 portrait-studio/tools/browser_check.py
```

## Surface fit and materials

Open a version 1 project to upgrade it in memory. Save to a new file. Version 2 embeds original source and mask PNGs, mesh coordinates and dye settings. Only the new editor understands version 2.

- Enable **Drag mesh pins** with guides visible. Drag any interior handle on the 4 × 4 grid. The perimeter stays fixed. Leave transparent padding in the source when the silhouette needs to move. The editor rejects folded or nearly collapsed triangles. Disable pin editing to resume ordinary placement. **Clear deformation** restores the original grid and keeps the affine fit. **Reset fit** changes only affine placement.
- Choose **Visibility** and load a PNG matching the component's original pixel dimensions. White keeps coverage, black or transparent hides it. Gray and partial alpha give intermediate coverage. **Invert** reverses that selection. Disable **Apply mask** to compare, or remove the mask. Edit masks externally and reload them to update their shapes.
- Choose **Material A** or **Material B** and load a separate selection PNG for each. Select a midtone color. The ramp maps original brightness through black, the chosen color and white. Keep ink, catchlights and unrelated surfaces outside the selection. A runs before B, so use disjoint masks for independent controls. Disable a channel to restore the underlying paint.
- Masking and dye happen in source coordinates before deformation, placement and layer opacity. Recheck mask alignment after replacing a source. Contacts stay attached to source coordinates even when hidden. Compare residuals after moving pins. Mesh guides are excluded from exports.

The editor uses CPU rasterization. Large drafts can be slow during pin drags. Mask brushes, catalog publishing and game rendering remain outside this prototype.
