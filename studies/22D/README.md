# Woodland 22D and 22E

The project owner approved the 22C anatomy at 054468d. Its digest is recorded in [the decision file](../../trainers/woodland/approval.json). The earlier studio and its validation stack remain available for comparisons.

[Download the offline studio](../../previews/woodland-22DE.html) using Download raw file. Open it in a current browser. Restore shows the whole portrait. Foundation clears every part. Inspect layers offers both individual plates and diagnostic omissions. Omitting a single cutout exposes raw seams. Use the grouped hair and garment switches for complete removals. The tie switch changes only the wrap pigment.

## Separation

Run `node studies/22D/build.mjs` from the repository root. The builder checks the approved digest before reading any paint. [Stack](stack.json) records the registered plates. All are native Woodland samples. The earlier registration helper separates the two brow ends. Eyes, brows, nose and smile have independent controls. The rear locks, sweep, braid and wrap form one fitted style. The shoulder crossing belongs to the braid.

Anatomy supplies the initial pixels. The original head brushwork differs from the newly painted surface. The finish stores per-channel differences modulo 256 on exposed skin only. The edge matte clears a small number of foundation pixels outside the native silhouette. These are data PNGs. Preserve all four channels including zero-alpha RGB. No master render is embedded. The studio writes registered straight RGBA on painted pixels since the existing cutouts already contain antialiased edges. This requires the supplied compositor. Ordinary source-over in a graphics editor gives a different result.

The native jacket has occluded areas beneath the plait. Removing hair or disabling the original finish selects the unobstructed 22C garment plates. These pass behind and in front of the same body. Their original cut and shoulder registration stay unchanged.

## Reassembly

Run `node studies/22E/check.cjs` after building. The test opens the self-contained studio offline, checks the approved bare foundation, toggles groups, isolates and omits plates, mirrors, restores and downloads a transparent PNG. It compares that download against the actual composited bytes and checks all alpha and visible RGB against the frozen master. RGB on fully transparent pixels is immaterial.

- [Full portrait](../22E/reconstructed.png) and [mirror](../22E/mirror.png)
- [Face without hair](../22E/face.png) and [outfit removed](../22E/casual.png)
- [Exact transparent export](../22E/transparent.png) and [difference mask](../22E/difference.png)

Initial direct stacking differed in 358,010 pixels. Earlier omission tests exposed missing shoulder paint beneath the braid. The clean garment restores this coverage. The final transparent export has zero differing visible pixels. The background preview can round translucent edges by one channel level in Chromium. Use the transparent export for comparison. No alternate catalog or release is included.
