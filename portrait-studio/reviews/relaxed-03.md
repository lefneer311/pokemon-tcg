# Gate 03 · Relaxed forward authoring rehearsal

The user approved the [Gate 02 registration](relaxed-02.md) at 9c614b5 and authorized the freeze. [relaxed-r1](../assets/front/relaxed/library/templates/relaxed-r1.json) contains the exact 1254 × 1254 relaxed-doll-r1 PNG, 54 landmarks, 48 curves, 11 protected polygons and zero components. The doll, map and overlay files are unchanged. See [registry](../assets.json) for file digests.

Registration SHA-256 is `e9f4195f9eee4dc2ba2c7a3856a6e42d4bf248e071674ba1ef1fa8969a7b7eca`. The [freeze test](../relaxed.test.mjs) compares the embedded PNG and map and exercises point, curve and polygon tampering. To reproduce the master from the repository root in an empty scratch library, run

```sh
library=$(mktemp -d)
node portrait-studio/library.mjs "$library" template relaxed-r1 portrait-studio/assets/front/relaxed/map-r1/project.json
cmp "$library/templates/relaxed-r1.json" portrait-studio/assets/front/relaxed/library/templates/relaxed-r1.json
```

## Disposable rehearsal results

- Krita 5.2.9 saved and reopened a scratch KRA with the locked doll and two opaque test buffers. Default PNG serialization changed the file digest despite identical RGBA. The [bridge](../KRITA.md) verified the projection, retained the original file bytes and refused a mismatched source.
- Recreated the master byte for byte and bound the export. Moved front mesh pin 12 from (627, 627) to (635, 623). Used a cut mask with a 600 × 600 opening at (320, 300) and a separate material A tint. Cleared the fit and reapplied a stored preset before validation.
- Chromium and OpenCV checked Pupil L, Nose tip and Shoulder R on both buffers. Maximum residual was below 0.000001 px against a 0.01 px test limit. A control shift of one pixel failed all three front contacts. These synthetic contacts exercise transform arithmetic only.
- Checked front clearance at Eye clearance L and Jaw shadow, opaque coverage at Arm interior L and rear coverage at all three. Bare, rear, front and both passed with zero failed pixels and successful doll restoration. Generated diagnostic sheets in scratch storage.
- Simulated a review decision in the disposable library, composed and forked the first revision, then synced a changed native export with mask refresh. Source pixels changed while mesh and masks matched. The rejected child could not compose. Recomposition of its parent was byte-identical.

No test component, decision or rendered sheet enters the production library. Gate 03 awaits user review. Hold Gate 04 shirt work until authorized.
