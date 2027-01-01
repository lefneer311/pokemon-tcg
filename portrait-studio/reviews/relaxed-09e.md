# Gate 09 · Supported shoulder braid R5

[Coat](../assets/front/relaxed/chestnut-r5/plait.png) · [With bow](../assets/front/relaxed/chestnut-r5/assembly.png) · [Without accessories](../assets/front/relaxed/chestnut-r5/plain.png) · [R4 and R5 comparison](../assets/front/relaxed/chestnut-r5/compare.png)

![R4 on bare shoulder, R5 on bare shoulder, shirt and vest](../assets/front/relaxed/chestnut-r5/transition.png)

[Previous shoulder](../assets/front/relaxed/chestnut-r4/neck.png) · [New shoulder](../assets/front/relaxed/chestnut-r5/neck.png) · [Shirt](../assets/front/relaxed/chestnut-r5/shirt.png) · [Vest](../assets/front/relaxed/chestnut-r5/vest.png)

## What changed

On feature/painted-avatars at 6c181ea, R4 had a convincing upper wrap but the lower section hung vertically. R5 keeps the first 760 rows of the braid and every other layer except the bow unchanged. The weave comes inward at the trapezius, turns outward across the clavicle and carries the tie 64 pixels right and 30 down. The bow follows the new direction. A soft shadow under the lower weave is clipped to the doll support and disappears with the braid. The loose ends extend beyond the crop.

This is a pose-specific raster fit. The same curve and shadow serve each outfit. Check the collar and lapel contact on the coat alongside the exposed shoulder before approval. See [fit guidance](../FIT.md#hair-and-accessories-resting-on-the-body).

## Reproduction

2027-01-01 workspace clock. No new image generation. [Source and provenance](relaxed-09d.md) remain unchanged. The [Krita 5.2.9 master](../assets/front/relaxed/chestnut-r5/hair.kra) uses a flattened reference. The [desk project](../assets/front/relaxed/chestnut-r5/project.json) controls final depth. [Batch report](../assets/front/relaxed/chestnut-r5/review.json).

Use R4 fresh.png and braid.png (as old.png), R1 source.png and the locked doll.png. Save the map generator as drape.mjs. The first fit trial compressed the lower links by rotating the inverse sampling coordinates in the wrong direction. The following settings correct the direction and keep the weave continuous across the tie.

```js
import {writeFileSync} from 'node:fs'
// Target y, lateral offset, derivative, source y, source derivative.
const pins=[[760,0,0,760,1],[920,-21,-.035,915,.86],[1010,-5,.53,987,.88],[1120,64,.49,1090,.95],[1254,90,-.05,1215,.9]]
const w=1254, map=Buffer.alloc(w*w*6,128)
for(let y=0;y<w;y++) {
 let k=0
 while(pins[k+1][0]<y)k++
 const a=pins[k],b=pins[k+1],h=b[0]-a[0],t=(y-a[0])/h
 function at(i,u=t){
  if(y<=760)return i===1?0:y
  return a[i]+(b[i]-a[i])*u*u*(3-2*u)+h*u*(1-u)*((1-u)*a[i+1]-u*b[i+1])
 }
 const dx=at(1),slope=(at(1,t+.001)-at(1,t-.001))/(.002*h)
 for(let x=0;x<w;x++){
  const q=x-836-dx, r=Math.exp(-Math.pow(q/165,2)), angle=Math.atan(slope)*r
  const sx=x-dx+q*(Math.cos(angle)-1),sy=at(3,t)+q*Math.sin(angle)
  const i=6*(y*w+x)
  map.writeUInt16BE(Math.round(32767.5+(sx-x)*100),i)
  map.writeUInt16BE(Math.round(32767.5+(sy-y)*100),i+2)
 }
}
writeFileSync('map.rgb',map)

```

```sh
set -e
convert fresh.png -channel A -level 12%,94% +channel -virtual-pixel transparent -define distort:viewport=1254x1254+0+0 -distort SRT '525,1025 .57,.48 -4 836,1090' +repage raw.png
convert doll.png -channel A -threshold 50% +channel -crop 1254x843+0+0 +repage -background none -gravity northwest -extent 1254x1254 jaw.png
node drape.mjs
convert raw.png -size 1254x1254 -depth 16 -endian MSB rgb:map.rgb -define compose:args=327.675x327.675 -compose Displace -composite -compose DstOut jaw.png -composite bent.png
convert old.png -crop 1254x760+0+0 +repage \( bent.png -crop 1254x494+0+760 +repage \) -append weave.png
convert weave.png -background "#411a20" -shadow 38x5+5+9 +repage -gravity northwest -crop 1254x1254+5+1 +repage cast.png
convert doll.png -alpha extract -morphology Erode Disk:4 -crop 1254x310+0+944 +repage -background black -gravity south -extent 1254x1254 -blur 0x7 support.png
convert cast.png \( support.png -alpha copy \) -compose DstIn -composite weave.png -compose Over -composite braid.png
piece(){ convert source.png -crop "$2" +repage -channel A -fx "$4" +channel -virtual-pixel transparent -define distort:viewport=1254x1254+0+0 -distort SRT "$3" +repage "$1.png"; }
piece bow 268x224+682+465 '127,79 .51 -30 900,1120' 'a<.1?0:a'
```

All 17 stacks passed. Academy §10 provisional assessment carries over from R4. Visual QA awaits review of the contact path and shadow. In-game readability pending. Hold Gate 10.
