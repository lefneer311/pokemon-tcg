# Gate 09 · Chestnut hair R2 on relaxed-r1

[Before](../assets/front/relaxed/gold-r1/assembly.png) · [Full assembly](../assets/front/relaxed/chestnut-r2/assembly.png) · [Without accessories](../assets/front/relaxed/chestnut-r2/no-accessories.png) · [Without clothing](../assets/front/relaxed/chestnut-r2/bare.png) · [110% eyes raised 15°](../assets/front/relaxed/chestnut-r2/raised.png)

![Hair options at 340 pixels](../assets/front/relaxed/chestnut-r2/sheet.png)

Read across the top two rows with accessories, then the same choices below without them.

| Front | Short | Braid | Braid with bow |
| --- | --- | --- | --- |
| Open | [Short](../assets/front/relaxed/chestnut-r2/short.png) | [Plait](../assets/front/relaxed/chestnut-r2/plait.png) | [Tied](../assets/front/relaxed/chestnut-r2/tied.png) |
| Swept | [Short](../assets/front/relaxed/chestnut-r2/swept.png) | [Plait](../assets/front/relaxed/chestnut-r2/unbowed.png) | [Tied](../assets/front/relaxed/chestnut-r2/assembly.png) |

Also check the [crown alone](../assets/front/relaxed/chestnut-r2/crop.png) and [crown with fringe](../assets/front/relaxed/chestnut-r2/crop-fringe.png).

## Revision 2 · Fit review pending

[Earlier short waves](../assets/front/relaxed/chestnut-r1/short.png) · [Revised short waves](../assets/front/relaxed/chestnut-r2/short.png) · [Side by side](../assets/front/relaxed/chestnut-r2/compare.png)

On feature/painted-avatars at d5e8355 the open cut left the temples bare and the plait looked too small. Reused the [original painted sheet](../assets/front/relaxed/chestnut-r1/source.png) from [R1](relaxed-09.md) on 2027-01-01 (workspace clock). No new generation. All previously approved layers remain separate. Use the fitting desk project for final depth. The flattened reference in Krita cannot put the jewellery over the new hair.

The crest uses a curved raster fit to lower the hairline without adding height above the skull. Two smaller locks sampled from the same waves fill the ear seats and are part of the crown even with fringe off. The centre hairline at x=638 moves from y=202 to 250 at half opacity. The frozen landmark is y=253. The braid width scale increases from .46 to .69, length from .46 to .495. Its painted area across rows 800–999 increases about 44%. The bow centre follows the binding to (931,1043). Glasses and earrings now draw above hair. The bow requires the braid and the braid requires the rear waves.

ImageMagick settings before Krita 5.2.9 export, using source.png from R1 and the frozen doll.png.

```sh
set -e
piece(){ convert source.png -crop "$2" +repage -channel A -fx "$4" +channel -virtual-pixel transparent -define distort:viewport=1254x1254+0+0 -distort SRT "$3" +repage "$1.png"; }
piece cap 730x440+0+0 '423,190 1.42,1.21 3 629,252' 'a<.1||(j>409&&i>305&&i<520)?0:a'
convert cap.png -virtual-pixel transparent -distort Polynomial '2 0,0 0,0 630,0 630,0 1254,0 1254,0 0,260 0,260 630,260 630,260 1254,260 1254,260 0,560 0,463 630,560 630,463 1254,560 1254,463' crest.png
piece fringe 655x270+0+410 '477,61 .82,.85 3 680,191' 'a<.1||(j<26&&(i<295||i>515))||(j>252&&i>300&&i<535)?0:a'
piece back 800x590+0+664 '425,300 1.04,1.08 3 627,459' 'a<.1||j<22&&(i<300||i>535)?0:a'
piece raw 354x1254+900+0 '160,12 .69,.495 -18 792,631' 'a<.10||(i<50&&j>455&&j<690)?0:a'
convert doll.png -crop 1254x800+0+0 +repage -background none -gravity northwest -extent 1254x1254 jaw.png
convert raw.png jaw.png -compose DstOut -composite braid.png
piece bow 268x224+682+465 '127,79 .50 -18 931,1043' 'a<.1?0:a'
convert crest.png -virtual-pixel transparent -distort SRT '400,438 .68,.91 -7 411,470' -crop 330x325+200+180 +repage -background none -gravity northwest -splice 200x180 -extent 1254x1254 l.png
convert crest.png -virtual-pixel transparent -distort SRT '825,456 .69,.92 5 851,497' -crop 330x340+725+170 +repage -background none -gravity northwest -splice 725x170 -extent 1254x1254 r.png
convert l.png r.png -background none -flatten -channel A -fx "(i>440&&i<580&&j<370)?0:a*max(0,min(1,(j-317)/22))" +channel locks.png
convert locks.png crest.png -background none -flatten crown.png
```

[Short cut without accessories](../assets/front/relaxed/chestnut-r2/short-plain.png) · [Isolated crown](../assets/front/relaxed/chestnut-r2/crown.png) · [Isolated braid](../assets/front/relaxed/chestnut-r2/braid.png) · [Krita reference](../assets/front/relaxed/chestnut-r2/hair.kra) · [Desk project](../assets/front/relaxed/chestnut-r2/project.json) · [Fit report](../assets/front/relaxed/chestnut-r2/review.json)

The new regression test checks coverage on both sides without fringe, centre hairline height, plait volume, bow overlap and exact recovery of the approved stack. Tested all twelve eye presets and compared their isolated face and clothing renders with approved exports. Academy §10 assessment carries over from R1 for style, light, identity, technical output and provenance. Composition 2 for unobstructed eyes. Visual QA 1 pending review of the fuller temples and braid. In-game readability pending. Hold Gate 10.
