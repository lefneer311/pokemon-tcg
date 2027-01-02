# Local fitting desk

From the repository root run `node portrait-studio/serve.mjs` with Node 22+ and open http://127.0.0.1:4173/ on the same machine. Append a port number to change it. Stop with Ctrl+C. The local server serves the desk, player preview, approved pilot project and two named scenes. Files are read in the browser and downloads are local. There is no autosave.

This prototype is for software testing until the anatomy and map gates pass. Use the [browser test](tools/browser_check.py) for synthetic inputs. The editor cannot grant approval or verify registry membership. Follow [review](REVIEW.md) before importing production files.

## Working with a draft

1. **New from doll PNG** sets the native canvas and locks the doll. Name a landmark, press **Add**, then click the doll. Repeat for attachment and independent inspection points. For each new doll, complete the [required bilateral support map](FIT.md#required-support-map-for-every-new-doll-gate-02) and review the native overlay before creating the template.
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

## Visual fit profiles

Use **04 · Fit profile** in the left sidebar. Work in native doll coordinates with guides enabled. You can define the map before importing any component.

1. Name a contour. For **Curve**, click the start, a quadratic Bézier control point and the end. For **Polygon**, click at least three vertices around a protected or required area. The last edge closes automatically. Use **Back** to remove the latest point, **Finish** to commit or Escape to cancel. Clicks within eight display pixels of a landmark copy its coordinates. Zoom in to place nearby vertices independently.
2. Select a contour and use **Move a vertex**. Click the handle and then its new position. A shared edit affects every referencing rule. A locked component protects its assigned shapes. Remove all assignments before deleting a contour. Undo and redo include finished contours, vertex edits and rule changes.
3. Select a component and contour. **Protect** requires zero alpha throughout the selection. **Cover** requires full opacity. For antialiased areas enter inclusive bounds from 0 to 255 and choose **Set range**. Clear a requirement with **Remove rule**. Pink denotes clearance, green denotes other assigned ranges and blue denotes unassigned guides. Rule checks inspect the isolated component at its fitted position, including opacity and cut masks. The same shape can carry different rules on different layers.
4. Record independent contacts using Landmark fit. Set each tolerance in native pixels in the left sidebar. The default is one pixel. **Check selected layer** tests the current contacts and assigned areas and shows the isolated diagnostic. Each failing rule lists its pixel count and first violation. Exported PNGs exclude every guide.
5. **Save project** preserves editable contours, assignments and tolerances. **Export profile** creates the standalone [batch reference](KRITA.md#independent-profile) with the source doll digest, landmark map, stack, contact limits and compiled alpha checks. Give each component a unique name, at least one contact and at least one assignment. Profile export records expectations even when the current draft fails. Review and freeze the reference separately before testing candidates. Reopen the saved project for edits.

Polygon checks use pixel centers with left-inclusive, right-exclusive scanlines. Curves sample a single pixel track at quarter-pixel intervals along the control polygon length. Use polygons for wider clearance bands. Batch checks use the same compiled native pixel runs. A curve checks alpha along its path. Use adjacent coverage and clearance rules to constrain both sides of a seam.

## Visual diagnostics

**Check selected layer** switches the canvas to an isolated, read-only diagnostic at native registration. Cyan marks insufficient coverage and pink marks excess. Gold lines connect failed contacts to their target rings. Zoom for inspection. **Save diagnostic PNG** downloads that view. **Export PNG** still renders the ordinary guide-free preview selected in the toolbar. Use **Return to preview** to resume fitting. Editing the fit dismisses the diagnostic.

The editor inspects the current editable rules. Run [combination review](KRITA.md#combination-review) against a separate reviewed profile to test actual layer interactions.

### Paired eyes

For every style save three native fitting projects at the original angle
(90%, 100%, 110%). Use the original project for 100%. Paint separate,
full-canvas left and right layers at the doll's resolution. Assign exactly
one layer per Pupil L and Pupil R contact at its matching landmark. Start
at identity with editable, unmeshed foreground layers. Keep alternate
styles in separate projects so the pupil contacts are unambiguous.

Under **Paired eyes**, choose Size and Outer corners. Lowered and Raised
turn the two eyes in opposite directions around their own pupils. Use 5° lowered, Original, 10° raised or 15° raised.
Save retains the selection. Each change is one undo step. Only the pupils
are fixed during variation. Returning to 100% Original restores the other
contacts. Check all twelve exports for clearance at the brows and nose,
lash clipping and natural gaze before approving a style.

## Shared material controls

Open [the editable example](assets/front/relaxed/dye-r3/custom.json) in the current desk. Older builds ignore overrides. Choose **Reset all** for the original portrait with all groups linked. Projects from [the first palette study](assets/front/relaxed/dye-r1/project.json) retain their 31 masks and start linked. The new example also includes nose and mouth selections.

1. Pick a component and material. A shared material starts linked to its peers, including hidden layers. Clear **Link** to keep the current color and edit just that piece. Rechecking it adopts the group's current color.
2. Enter a six-digit hex value with or without #, or three whole numbers from 0 through 255. Press Enter or **Apply color**. The color picker applies on selection. These values specify the pigment midtone. The painted light and shade still vary across the surface.
3. **Reset piece** restores the selected material's original paint, detaching it when shared. **Original** clears every pigment while retaining the link choices. Other presets replace all pigments and retain those choices. **Reset all** clears pigments and restores default links. Undo and redo cover these operations.
4. Save the project JSON to keep the choices. Reopen it with **Open project**. A PNG captures the visible result only. The offline desk does not write to game saves.

To build the extended project from the first study with all controls at their original values run `node portrait-studio/component-dyes.mjs > /tmp/component-colors.json` from the repository root. Overrides are stored under `palette.detached` by layer name and channel index. An absent key follows the group. An explicit null restores that selection's original pixels.

The optional project-level palette links masks to a unique layer name and the digest of its embedded source. Each selection has its own luminance pivot and references a shared color by index. The desk applies the selections after layer masks and before deformation. The palette can tint locked garments without changing their signed data. Reloading or removing a palette source requires rebuilding the palette. The separate layer-level A and B controls remain available for unsealed drafts. Leave those off when evaluating the shared palette.

Both braid fits share Hair and Ribbon. Use braid and bow with the coat. For lighter outfits hide those two, plum and lining, then show braid-light with optional bow-light. Hide pine and returns together to remove the vest. Clothing selection is manual.

To regenerate this pose's masks from the pinned R6 inputs with Node 22+ and ImageMagick, run `node portrait-studio/relaxed-dyes.mjs > /tmp/portrait.json` from the repository root. Inspect new output before registering it. Do not reuse these pigment thresholds, button centers or masks on another pose.

The desk corrects the two original relaxed-r1 iris masks when opening older palette projects. Both the source digest and the mask digest must match. Save a new copy to retain the correction. Reopening the corrected copy skips the migration. Historical PNG exports stay unchanged.

## Player preview

Open http://127.0.0.1:4173/player.html on the same server. Allow time for the full resolution project to decode. This studio mockup starts with the approved relaxed doll and Gate 10 colors. Select a wardrobe, hairstyle, accessories, eye fit and pigments. The braid and bow follow the outer garment. Switch scenery below the portrait. Transparent PNG always excludes the background.

Save choices writes one slot on this browser origin (including port). Reload or use Restore saved to discard unsaved changes. Export JSON for a portable copy, then Import JSON on another device running the same catalog. Import only previews the choices until you save. Version 1 contains selections and color overrides, with no paint, file paths or transforms. It cannot open fitting projects or game saves. Clearing site data removes the local slot.

### Lark three-quarter candidate

Select Lark in the player or open http://127.0.0.1:4173/player.html#lark. Save before changing portraits. Switching reloads the project and discards unsaved changes. Each doll has an independent browser slot and catalog ID. Importing the other doll’s JSON is rejected. Blue hour exercises linked pigments and the separate metal and fabric controls. See [the review](reviews/lark.md) for the downloadable project, layered master and quality notes.

### Expression and finishing study

Start the local server as above. Open http://127.0.0.1:4173/critique.html first for a randomized comparison. Actual size enables scrolling. The reviewer can download their judgment after revealing the two versions. Nothing is sent or automatically saved. This hides labels in the interface only. It is not a secure anonymity system.

Open http://127.0.0.1:4173/player.html#lark-r2 to inspect the study. Select Laugh or Smile, then compare Contact shadows and Match materials separately. Show facial map draws on the scene canvas and the scene PNG for diagnostics. Turn it off before exporting artwork. Transparent PNG always omits guides. The overlay switch is temporary. The other controls have a dedicated saved slot and JSON catalog. The original Lark slot remains separate.

The study renders the original registered project through [the finishing pass](finish.mjs). Its additional sheet and [rig](expression.mjs) are required. Opening the original project in the fitting desk or Krita reproduces the earlier source layers only. Revisions to this study need their own scene exports, choices and review evidence.

### Lark projected registration

Open `player.html#lark-r3` on the studio server. Toggle guides over the full portrait and switch expressions. The R3 choice catalog and saves are isolated from both earlier fits. Blender is only needed to regenerate the construction. Run from portrait-studio into an empty scratch directory.

```sh
out=$(mktemp -d)
blender -b --factory-startup -t 1 --python-exit-code 1 --python tools/project_head.py -- "$out"
diff assets/three-quarter/lark-r3/projection.json "$out/projection.json"
node --test projection.test.mjs
```

Edit the sections and contact definitions in the Python source before rebuilding. The blend file is an inspection snapshot. Changes made there do not propagate back to the script. Compare projected coordinates on the same Blender build (4.3.2). Follow the [review sequence](reviews/lark-r3.md) before promoting any replacement.
