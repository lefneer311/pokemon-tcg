# Woodland · Hair fitting review

[Download the offline workshop](../../previews/woodland-19.html) with **Download raw file**, then open the HTML in a browser. Use **Original** to compare the current look with the master. **Restore** returns to the native painting.

[Full-size brow comparisons](brows.png) · [Braid with no front hair](braid.png)

![Hair fittings](proof.png)

Columns show Side sweep, Curls, Feather, Crop and None. Rows show the styles alone, with the braid, under Spruce, and without brows in contrasting colors. The brow sheet compares Original, Soft, Arched and None in both orientations with and without the braid.

The build reassigns the original brow pixels from the hair and face to their own movable layers. The renderer uses the existing crown locks behind the ear to continue the braid and keeps its shoulder crossing in front. Front and rear hair share a color control. These are registration and compositing changes using the existing paintings. No new generation or production promotion took place.

Run `node studies/19/build.cjs` and `node studies/19/check.cjs` with Node, ImageMagick, Playwright and Chromium. The check reproduces the sheets and tests the original image, reset, independent far brow, exposed neck and tie pigment. Subtle edge transitions at the far temple and hair highlight differences remain worth checking at full size.
