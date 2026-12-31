# Woodland facial registration study

[Download the standalone study](../../previews/woodland.html) and compare Original, Assembly and Clear face. Select one of the six facial parts to move or hide it. Reset restores the native placement.

[Assembly](assembled.png) · [Cleared face](clear.png) · [Extreme pigments](stress.png)

The source is the existing [Woodland painting](../ensemble/3.webp). No new artwork was generated. The workshop classifies original pixels in native registration, samples cheek texture beneath the features, and draws six separate canvases. Run `node studies/16/build.mjs` and `node studies/16/test.cjs` from the branch root with Chromium and Playwright. The test compares decoded browser renders by lossless PNG equality and verifies each hidden feature changes the output.

Verdict: the original expression survives reassembly. Fine residual edges on the cleared face and color boundaries under extreme dyes need more work. The scalp and clothing beneath hair have not been reconstructed. This isolated test does not qualify alternate features or the full wardrobe for release.
