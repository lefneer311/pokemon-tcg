# Gate 09 · Shoulder braid R3

[With bow](../assets/front/relaxed/chestnut-r3/assembly.png) · [No bow](../assets/front/relaxed/chestnut-r3/unbowed.png) · [Open forehead](../assets/front/relaxed/chestnut-r3/tied.png) · [Without accessories](../assets/front/relaxed/chestnut-r3/no-accessories.png)
![Neck, shirt and vest detail](../assets/front/relaxed/chestnut-r3/transition.png)


[Neck and shoulder](../assets/front/relaxed/chestnut-r3/neck.png) · [Shirt](../assets/front/relaxed/chestnut-r3/shirt.png) · [Vest](../assets/front/relaxed/chestnut-r3/vest.png) · [Coat](../assets/front/relaxed/chestnut-r3/plait.png)

![Earlier braid on left and revised braid on right](../assets/front/relaxed/chestnut-r3/compare.png)

## Fit decision

2027-01-01 workspace clock, feature/painted-avatars at 2b60f96. The [R2](relaxed-09b.md) short cut stays fixed. The braid needed more length, volume and a curved attachment. No new generation. Use the [R1 source](../assets/front/relaxed/chestnut-r1/source.png), frozen doll and the R2 components. Only the braid and its bow change.

A straight enlargement left the braid pinned under the ear. The first curved fit left a large gap on removal of the coat. This version starts behind the jaw, turns around the neck on a 190 px radius and drops vertically over the shoulder at x=825. A displacement map samples the painted weave by radius and arc length. The neck hides the upper run, then the braid passes in front of the wardrobe. The gold centre sits at (825,1130), 87 px below R2. The tassel intentionally continues past the crop. The woven section covers about 39% more pixels across y=800–999 at half opacity.

[Isolated braid](../assets/front/relaxed/chestnut-r3/braid.png) · [Bow](../assets/front/relaxed/chestnut-r3/bow.png) · [Krita 5.2.9 master](../assets/front/relaxed/chestnut-r3/hair.kra) · [Layered project](../assets/front/relaxed/chestnut-r3/project.json) · [Fit report](../assets/front/relaxed/chestnut-r3/review.json)

The layered project controls final depth, including earrings above hair. ImageMagick raster fitting before import into Krita follows.

```sh
set -e
convert source.png -crop 354x1254+900+0 +repage -channel A -fx 'a<.10||(i<50&&j>455&&j<690)?0:a' +channel -background none -gravity west -splice 470x0 -extent 1254x1254 strip.png
convert -size 500x704 xc:black -depth 16 -fx 'xx=i-55; yy=j-345; rr=hypot(xx,min(0,yy)); .5+(636+(rr-190)/.91-(i+580))/1254' mx.png
convert -size 500x704 xc:black -depth 16 -fx 'xx=i-55; yy=j-345; .5+(10+(yy<0?190*atan2(xx,-yy):298.45+yy)/.60-(j+550))/1254' my.png
convert mx.png my.png mx.png -combine -set colorspace sRGB -background grey50 -gravity northwest -splice 580x550 -extent 1254x1254 map.png
convert strip.png map.png -virtual-pixel transparent -define compose:args=627x627 -compose Displace -composite -compose Over -crop 445x704+635+550 +repage -background none -gravity northwest -splice 635x550 -extent 1254x1254 raw.png
convert doll.png -channel A -threshold 50% +channel -crop 1254x885+0+0 +repage -background none -gravity northwest -extent 1254x1254 jaw.png
convert raw.png jaw.png -compose DstOut -composite braid.png
piece(){ convert source.png -crop "$2" +repage -channel A -fx "$4" +channel -virtual-pixel transparent -define distort:viewport=1254x1254+0+0 -distort SRT "$3" +repage "$1.png"; }
piece bow 268x224+682+465 '127,79 .56 0 825,1130' 'a<.1?0:a'
```

All 17 fit cases passed. R2 short and swept exports and Gate 08 without hair match byte for byte. Academy §10 R2 style, palette, identity, composition and provenance carry over. Visual QA remains pending user review of shoulder depth and intentional tassel crop. In-game readability pending. Hold Gate 10.
