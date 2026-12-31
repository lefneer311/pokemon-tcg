# Woodland 22D and 22E · Partial isolation study

The [offline workshop](../../previews/woodland-22DE.html) loads the same approved 22C anatomy and garment every time. Restore enables the available parts. Foundation clears them. Inspect layers isolates or omits a plate. Disable the scene to export transparent RGBA.

The eyes, nose and smile are retained legacy samples from 88d808d for diagnosis. They demonstrate the requested combinations and do not establish independently authored provenance. The [near brow](brow/sheet.png) is pending review. Rear hair, the far brow, sweep, braid and wrap are withheld. Do not promote this build or start F.

## Reproduction from the branch root

    node studies/22D/build.mjs
    node studies/22E/controls.mjs
    node studies/22E/check.cjs
    git show 88d808d:previews/woodland-22DE.html > /tmp/rejected.html
    node studies/22E/check.cjs /tmp/rejected.html

The last command requires history and must fail on protected pixels. In that version Foundation with original finish enabled followed by hairstyle changed 31,832 pixels in [360,560) × [281,495) and all 2,448 pixels in [481,617) × [550,568). The signed skin adjustment stopped at row 568 without clothing. The jacket also changed with hair. Exact reassembly hid both problems.

## Admission

Follow [D and E](../../production/FEATURE-SEPARATION.md). Start with the complete near brow alone. Its old extent ended at x504. Test the taper past x510 independently of the sweep. Check the far brow against the scalp. Use one new transparent source per pending slot in contract.mjs. Declare fitted bounds and forbidden samples before painting. The protection boxes sample clear skin and features for this style only. They do not certify the entire silhouette. Check the isolated original at full size before recording its digest in sources.json. Keep the failed source in history. Never change bounds just to pass a candidate.

Rebuild and run the checks above. Compare [active layers](../22E/active.png), [foundation](../22E/foundation.png), [no jacket](../22E/casual.png), [mirror](../22E/mirror.png) and [transparent export](../22E/transparent.png). The diagnostic permits pending slots. Production still uses a historical head and outfit stack and must migrate to the reviewed independent stack before release.

The AV-024 control also rejects the old sweep at (418,579), rear hair at (370,570) and braid at (862,946). The AV-025 control rejects the original near brow ending at x504. Keep both synthetic controls in studies/22E/controls.mjs. The workflow checks both the committed workshop and a fresh rebuild.
