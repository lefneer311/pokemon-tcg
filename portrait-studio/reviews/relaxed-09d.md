# Gate 09 · New chestnut braid

[Open forehead, no bow](../assets/front/relaxed/chestnut-r4/plait.png) · [Swept fringe, no bow](../assets/front/relaxed/chestnut-r4/unbowed.png) · [With bow](../assets/front/relaxed/chestnut-r4/assembly.png) · [No accessories](../assets/front/relaxed/chestnut-r4/plain.png)

![Neck, shirt and vest](../assets/front/relaxed/chestnut-r4/transition.png)

[Neck](../assets/front/relaxed/chestnut-r4/neck.png) · [Shirt](../assets/front/relaxed/chestnut-r4/shirt.png) · [Vest](../assets/front/relaxed/chestnut-r4/vest.png) · [Full source with loose ends](../assets/front/relaxed/chestnut-r4/fresh.png)

## Independent review

2027-01-01 workspace clock, feature/painted-avatars. The user prefers the R2 short cut and requested replacement of the R3 braid at 0c1f1a4. The short cut is held fixed independently of this review. A decision on the short cut does not lock the extension, its hidden root, masks or binding. R3 remains historical evidence only. This candidate awaits review before Gate 10.

The [new braid](../assets/front/relaxed/chestnut-r4/braid.png) includes its own double wrap. The [optional bow](../assets/front/relaxed/chestnut-r4/bow.png) uses the original R1 sheet. In the [desk project](../assets/front/relaxed/chestnut-r4/project.json), hide the bow to inspect the wrap. Use the project for final depth. The [Krita master](../assets/front/relaxed/chestnut-r4/hair.kra) includes a flattened reference and a hidden study. Earlier components are retained from R2. No prior braid pixels enter the replacement.

## Source and fit

Original text-only ImageGen transparent raster for this project, 1024 × 1536, defaults with no seed supplied. No external artwork.

> One single isolated dark espresso chestnut brown HAIR BRAID, entire length visible, transparent background. Tall vertical canvas. A beautifully painted paper doll hair extension, NO person, no head. Classic hand drawn Japanese adventure anime cel illustration with fine warm dark ink linework, delicate dry watercolor pigment texture, deep reddish espresso shadows and restrained cinnamon chestnut brush highlights from upper left. Silhouette like a slight S. At top, thick lush loose sweeping hair comes in from UPPER LEFT curving diagonally right around an implied shoulder into a very FULL wide soft pillowy three-strand plait with oversized interlocking chevron lobes, then hanging straight DOWN under gravity. Gradual gentle taper through about five alternating crossovers, with a few fine wispy curling flyaways. A small simple tight dark teal fabric elastic wrapped twice visibly PINCHES all the hair into a cinched narrow waist about 75 percent of the way down. Immediately below this binding the hair BURSTS OUT into a generous flared feathery tassel of several loose wavy locks ending in fine points, about three times wider than the binding. No bow, no decorations. Rich earthy deep brown hair, not orange. Fine organic painted edges. Full silhouette entirely within frame.

The first straight placement left a gap at the neck. A four-degree turn puts the root behind the jaw. The painted sweep turns forward without a displacement map. The bow centre follows the wrap at (836,1090). Loose ends continue past the lower crop. ImageMagick settings before Krita 5.2.9 export follow.

```sh
set -e
convert fresh.png -channel A -level 12%,94% +channel -virtual-pixel transparent -define distort:viewport=1254x1254+0+0 -distort SRT '525,1025 .57,.48 -4 836,1090' +repage raw.png
convert doll.png -channel A -threshold 50% +channel -crop 1254x858+0+0 +repage -background none -gravity northwest -extent 1254x1254 jaw.png
convert raw.png jaw.png -compose DstOut -composite braid.png
piece(){ convert source.png -crop "$2" +repage -channel A -fx "$4" +channel -virtual-pixel transparent -define distort:viewport=1254x1254+0+0 -distort SRT "$3" +repage "$1.png"; }
piece bow 268x224+682+465 '127,79 .51 -4 836,1090' 'a<.1?0:a'
```

[Comparison](../assets/front/relaxed/chestnut-r4/compare.png) · [17 fit cases](../assets/front/relaxed/chestnut-r4/review.json)

R2 open and swept short cuts and the unmodified Gate 08 stack matched their earlier exports byte for byte. Regression probes measure the taper and flare without the bow. Academy §10 provisional scores of 2 for style, palette and identity (chestnut ink, copper light and fixed character), composition (clear eyes), technical output (native alpha) and provenance (original source). Visual QA 1 pending review of the new silhouette and lower crop. In-game readability pending. Hold Gate 10.
