# Gate 08 · Lagoon set on relaxed-r1

[Full outfit](../assets/front/relaxed/gold-r1/assembly.png) · [Before](../assets/front/relaxed/face-r1/assembly.png) · [All twelve eyes](../assets/front/relaxed/gold-r1/eyes.png)

[Frames alone](../assets/front/relaxed/gold-r1/frames.png) · [Earrings alone](../assets/front/relaxed/gold-r1/earrings.png) · [Necklace alone](../assets/front/relaxed/gold-r1/necklace.png) · [Without clothing](../assets/front/relaxed/gold-r1/bare.png) · [Shirt](../assets/front/relaxed/gold-r1/shirt.png) · [Vest](../assets/front/relaxed/gold-r1/vest.png) · [Coat without vest](../assets/front/relaxed/gold-r1/coat.png)

## Source and fit

2027-01-01 workspace clock, feature/painted-avatars at ec6989b. Gate 07 approved with four eye angles. Original text-only ImageGen transparent sheet for this project. No third-party artwork. Model defaults, no seed supplied.

> Square transparent PNG accessory painting sheet. ONLY three separate isolated objects in three rows, no people, no shadows, no lettering. Hand painted classic Japanese adventure anime cel illustration with fine dark umber ink contours, subtle dry watercolor pigment, antique champagne gold highlights lit upper left. TOP THIRD: one perfectly straight frontal pair of delicate fine gold wire spectacles with two large rounded panto circular frames and a short arched gold saddle bridge, clear totally empty transparent lens openings, no glass, NO arms behind, tiny hinges on outermost sides. Symmetric, full width. MIDDLE third: two very small matching earrings far apart, each is a tiny round gold stud with a short dangling deep turquoise faceted teardrop jewel with gold bezel. BOTTOM third: a very wide shallow V shape delicate fine articulated gold necklace chain from left edge and right edge hanging down to a single small matching teal teardrop pendant in the center, open ends on top, no clasp or back loop. Plenty of vertical transparent space between items. Fine dark outlines around all metal, elegant clean readable silhouettes.

Krita 5.2.9 master contains the sheet, locked doll and assembled face reference with the four fitted rasters. Use project.json for the actual stack. The chain goes under all clothing. Each ear has its own vertical drop. Spectacle arms use a short painted strip from the rim. The bridge and ear seats anchor this design. Its round frame hinges sit lower than the template hinge guides. The outer lashes extend past the wire rims on some large settings. No lens tint or dye masks in this fit pass.

The first pendant leaned with the chain. Separate left and right chain runs now meet a vertical pendant. The far temple missed the seat so its tip moved from (880,476) to (876,473). ImageMagick raster settings on the source sheet follow.

```sh
set -e
piece(){ convert source.png -crop "$2" +repage -channel A -fx 'a<.12?0:a' +channel -virtual-pixel transparent -define distort:viewport=1254x1254+0+0 -distort "$3" "$4" +repage "$1.png"; }
piece rims 1254x500+0+0 SRT '626,176 .372,.303 3.4 630,486'
piece left 450x220+0+530 SRT '231,49 .405 0 402,598'
piece right 450x220+804+530 SRT '218,49 .405 0 834,623'
piece cl 607x363+0+770 Affine "30,26 475,820 626,351 651,995 626,475 636,1036"
piece cr 607x363+647+770 Affine "579,26 729,870 -20,351 651,995 -20,475 678,1026"
piece drop 120x150+566+1104 SRT "60,17 .385 0 651,995"
convert drop.png -channel A -fx "j<1000&&abs(i-651)>6?0:a" +channel drop.png
convert cl.png cr.png drop.png -background none -flatten chain.png
piece arm1 50x26+293+6 Affine '0,12 381,446 50,12 424,493 0,30 376,451'
piece arm2 50x26+293+6 Affine '0,12 837,517 50,12 876,473 0,30 842,522'
convert arm1.png arm2.png rims.png -background none -flatten glasses.png
```

## Fit evidence

[Report](../assets/front/relaxed/gold-r1/review.json) · [Project](../assets/front/relaxed/gold-r1/project.json) · [Krita](../assets/front/relaxed/gold-r1/gold.kra) · [Frames](../assets/front/relaxed/gold-r1/glasses.png) · [Chain](../assets/front/relaxed/gold-r1/chain.png) · [Left](../assets/front/relaxed/gold-r1/left.png) · [Right](../assets/front/relaxed/gold-r1/right.png)

21 native stacks passed reverse replay and compositing checks, including all 16 accessory combinations on the full outfit. Removing accessories matched the 12 reviewed eye renders byte for byte. The nasal landmark at (630,480) is a registration point. A pixel probe there found transparent space. The saddle starts at y=482 and is solid at y=486. The regression test checks that two-pixel offset, ear seats, piercings, neck contacts and clear pupils.

Academy §10 provisional review, two points each for style (fine painted contours), palette (warm gold and teal highlights), identity (unchanged face), composition (eyes remain central), provenance (original sheet) and technical output (native transparent layers). Visual QA 1 pending review of temple angle and outer lash overlap at 110%. In-game readability pending. Stop before hair for user fit review.
