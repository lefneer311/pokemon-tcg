# Gate 09 · Chestnut hair on relaxed-r1

[Before](../assets/front/relaxed/gold-r1/assembly.png) · [Full assembly](../assets/front/relaxed/chestnut-r1/assembly.png) · [Without accessories](../assets/front/relaxed/chestnut-r1/no-accessories.png) · [Without clothing](../assets/front/relaxed/chestnut-r1/bare.png) · [110% eyes raised 15°](../assets/front/relaxed/chestnut-r1/raised.png)

![Hair options at 340 pixels](../assets/front/relaxed/chestnut-r1/sheet.png)

Read across the top two rows with accessories, then the same choices below without them.

| Front | Short | Braid | Braid with bow |
| --- | --- | --- | --- |
| Open | [Short](../assets/front/relaxed/chestnut-r1/short.png) | [Plait](../assets/front/relaxed/chestnut-r1/plait.png) | [Tied](../assets/front/relaxed/chestnut-r1/tied.png) |
| Swept | [Short](../assets/front/relaxed/chestnut-r1/swept.png) | [Plait](../assets/front/relaxed/chestnut-r1/unbowed.png) | [Tied](../assets/front/relaxed/chestnut-r1/assembly.png) |

Also check the [crown alone](../assets/front/relaxed/chestnut-r1/crop.png) and [crown with fringe](../assets/front/relaxed/chestnut-r1/crop-fringe.png).

## Source and fitting

2027-01-01 workspace clock, feature/painted-avatars, approved Gate 08 at b0b57b2. Original transparent ImageGen sheet created for this project from text only. Default settings, no seed supplied, no external artwork.

> Square transparent game portrait paper doll HAIR ONLY sprite sheet. Exactly FIVE separate pieces, ample transparent gaps. No head, no skin, no face, no neck. All hair same rich dark chestnut espresso with cinnamon highlights on upper left. Beautiful classic hand-inked adventure anime, elegant thick flowing waves defined in tapered clumps with warm charcoal outlines, clear deep cel shadows, dry watercolor subtle grain and fine sunlit copper highlights. TOP LEFT across left 65% of sheet: a short elegant voluminous swept back wavy pixie hair cap viewed from directly in front. Dome with an open arched transparent cutout below the forehead, short tapered sideburn points at the temples. Open bottom. BOTTOM LEFT across left 65%: a separate full solid dark mass of loose tousled short wavy bob back hair, viewed from behind, solid filled entire silhouette with flipped out curling ends, NO opening. RIGHTMOST 25% full height: one isolated long thick loose plaited hair braid vertical, narrows to bound thin waist then fluffy loose pointed tassel at bottom, no ribbon. CENTER LEFT in the GAP between cap and bob: a separate single dynamic swoop of wavy side swept bangs with tapered ends pointing left, to overlay forehead. MIDDLE near braid but separate: one small teal fabric bow with gold center. Transparent gutters between all pieces. NO text.

The [Krita master](../assets/front/relaxed/chestnut-r1/hair.kra) uses the approved ensemble as a locked reference. The [desk project](../assets/front/relaxed/chestnut-r1/project.json) retains every earlier layer separately. The back sits behind the doll. The crown and fringe share the part root. The braid needs the back. Its hidden root and bow share the rear tie reference, with the actual binding at (895,1049). Select the bow only with this braid. These dependencies are authored combinations, not enforced by the free layer toggles.

The first long temple lock crossed the right rim and the high bow obscured an earring. Shorten the crown, mask the braid root under the jaw only and shift the bow down to the binding. A full doll mask clipped the loose tail against the shoulder. The final mask ends above the coat crossing. Raster fitting before Krita 5.2.9 export used ImageMagick as follows.

```sh
set -e
piece(){ convert source.png -crop "$2" +repage -channel A -fx "$4" +channel -virtual-pixel transparent -define distort:viewport=1254x1254+0+0 -distort SRT "$3" +repage "$1.png"; }
piece crown 730x440+0+0 '423,190 1.34,.91 3 629,205' 'a<.1||(j>409&&i>305&&i<520)?0:a'
piece fringe 655x270+0+410 '477,61 .82,.85 3 680,156' 'a<.1||(j<26&&(i<295||i>515))||(j>252&&i>300&&i<535)?0:a'
piece back 800x590+0+664 '425,300 1.04,1.08 3 627,459' 'a<.1||j<22&&(i<300||i>535)?0:a'
piece raw 354x1254+900+0 '160,12 .46 -17 774,662' 'a<.10||(i<50&&j>455&&j<690)?0:a'
convert doll.png -crop 1254x800+0+0 +repage -background none -gravity northwest -extent 1254x1254 jaw.png
convert raw.png jaw.png -compose DstOut -composite braid.png
piece bow 268x224+682+465 '127,79 .39 -17 895,1049' 'a<.1?0:a'
```

## Review evidence

[Back](../assets/front/relaxed/chestnut-r1/back.png) · [Crown](../assets/front/relaxed/chestnut-r1/crown.png) · [Fringe](../assets/front/relaxed/chestnut-r1/fringe.png) · [Braid](../assets/front/relaxed/chestnut-r1/braid.png) · [Bow](../assets/front/relaxed/chestnut-r1/bow.png) · [Fit results](../assets/front/relaxed/chestnut-r1/review.json)

17 stacks passed reverse replay and fit checks. Removing hair exactly restored the Gate 08 assembly. All twelve eye settings rendered with hair and their isolated face and clothing stacks matched Gate 07 exports. Check the temple silhouette, the braid emerging beneath the right earring and the drape over the lapel.

Academy §10 provisional scores of 2 for style (tapered painted waves), light (copper upper-left accents), identity (unchanged underlying face), composition (eyes clear), technical output (native transparent exports) and provenance (original sheet). Visual QA 1 pending artist review of the joins. In-game readability remains pending. Hold Gate 10 dye work for approval.
