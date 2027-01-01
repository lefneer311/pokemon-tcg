# Gate 05 · Pine armhole depth revision 4

[Shirt and vest](../assets/front/relaxed/vest-r4/assembly.png) · [Vest alone](../assets/front/relaxed/vest-r4/vest-only.png) · [Front](../assets/front/relaxed/vest-r4/layer-001.png) · [Rear returns](../assets/front/relaxed/vest-r4/layer-002.png)

2027-01-01 UTC on feature/painted-avatars. User identified rear armhole interiors showing over the shirt in R3. The previous shoulder checks measured outer coverage and missed internal depth. Reused the registered R3 paint before collar masking, with the same original source and provenance. No new painting, dye or geometry transform. Split out both inner bands with complementary antialiased masks at native resolution. Preserved unsplit paint in the Krita 5.2.9 master. See pine4 records in assets.json.

Use studio.rear.returns behind the doll, approved ivory-r1 above the doll, then studio.front.pine with its conditional ivory collar stencil. Select both knit pieces together. The fitting desk still exposes independent switches for diagnostics. The current review uses the original colors. Separate dye variants and other shirts remain untested.

Run tools/fit_batch.py with the R4 project and profile, fresh export directory and --review directory. Compare sleeve visibility at six new locations against shirt alone. The Node regression also checks that rear paint exists beneath those pixels and that R3 visibly differs. Inspect both armholes and shoulder turns at full size. Artistic review pending. Hold Gate 06.

User approved this exact fit at ceb0407. Frozen together as pine-r4 and pine-back-r4.
