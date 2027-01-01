# Gate 09 · Two shoulder braid fits

[Exposed shoulder](../assets/front/relaxed/chestnut-r6/neck.png) · [Shirt](../assets/front/relaxed/chestnut-r6/shirt.png) · [Vest](../assets/front/relaxed/chestnut-r6/vest.png) · [Coat over shirt](../assets/front/relaxed/chestnut-r6/coat-shirt.png) · [Full coat](../assets/front/relaxed/chestnut-r6/plait.png)

[With vest bow](../assets/front/relaxed/chestnut-r6/vest-bow.png) · [With coat bow](../assets/front/relaxed/chestnut-r6/assembly.png) · [No jewellery](../assets/front/relaxed/chestnut-r6/plain.png) · [R5 left and R6 right](../assets/front/relaxed/chestnut-r6/compare.png)

2027-01-01 workspace clock, feature/painted-avatars at 636cca1. R5 still looked stiff. This draft uses the [provisional right shoulder](relaxed-support.md) on frozen relaxed-r1. No new generation or doll edits. The [R4 raster source and rights record](relaxed-09d.md) still apply.

![Front construction and inferred side view](../assets/front/relaxed/chestnut-r6/routes.png)

The initial sketches show the bare and coated routes. Red indicates the body. In the side sketch, forward is right. Teal comes around the neck close to the skin. Purple rises over the collar and clears the lapel. Depth is inferred.

![Native edge samples, bare and coat](../assets/front/relaxed/chestnut-r6/edges.png)

Cyan dots mark the supports. White tracks the outermost painted pixels including stray locks every five rows at alpha above 128. Gold tracks mean x. Both fits retain the upper wrap through row 759. The light fit presses inward over the trapezius and rolls outward at the clavicle. The raised collar carries the coat fit outward first, then the braid rolls inward across the lapel. Both release near the teal binding and fan below it. The frame crops the ends.

## Review and reproduction

Use the [Krita 5.2.9 master](../assets/front/relaxed/chestnut-r6/hair.kra) for isolated paints and the [desk project](../assets/front/relaxed/chestnut-r6/project.json) for final jewellery depth. Toggle braid and bow off before enabling braid-light and optional bow-light without the coat. Selection is manual. The light shadow uses the bare silhouette for all three light outfits. Look for lifted edges at the shirt collar and check whether the coat carries the weight convincingly.

The first light trial cut a lock flat under the jaw. The revised mask lets that lock cross the outer neck. Only braid-light intentionally overlaps the lateral Neck opening polygon. The [batch profile](../assets/front/relaxed/chestnut-r6/profile.json) protects the middle neck and pendant instead with rectangles (500,810,166,225) and (666,970,43,65). Keep those extra checks when regenerating the profile. The coat keeps the entire clearance. [Combination report](../assets/front/relaxed/chestnut-r6/review.json). Gate 09 was approved after this review. Academy §10 assessment remains provisional as in R4. Game crops pending.

Follow the [R5 input setup](relaxed-09e.md) with support-r1/guide.json, gold-r1/assembly.png and R2 back and crown. Save this as pins.mjs. Pins encode target y and x, tangent, source y and sampling rate.

```js
import {readFileSync} from 'node:fs'
const s=JSON.parse(readFileSync('guide.json')).surface
const [n,ny]=s['Neck turn'],[t,ty]=s.Trapezius,[c,cy]=s['Clavicle crossing'],[p,py]=s['Chest plane']
const light=process.argv[2]==='light'
const pins=light?[[760,836,0,760,1],[ny+10,n+37,.08,906,.94],[ty,t-8,.47,970,.92],[cy,c,.52,1032,.84],[py+13,p,.16,1090,.87],[1254,p-30,-.19,1214,1]]:
[[760,836,0,760,1],[ny,n+139,.37,876,.95],[ty-20,t+78,-.09,952,.94],[cy,c+7,-.52,1032,.85],[py+12,p-54,-.22,1090,.83],[1254,p-69,-.08,1210,1]]
export default pins.map(([y,x,...rest])=>[y,x-836,...rest])
```

In R5 drape.mjs replace the pins declaration with `import pins from './pins.mjs'`. Change q/165 to q/84 and multiply the angle by 0.78 to limit stretching of peripheral locks. Run the following as render with arguments `light doll 805`, rename braid.png to braid-light.png, then run with `coat assembly 810`.

```sh
set -e
convert fresh.png -channel A -level 12%,94% +channel -virtual-pixel transparent -define distort:viewport=1254x1254+0+0 -distort SRT '525,1025 .57,.48 -4 836,1090' +repage raw.png
convert doll.png -channel A -threshold 50% +channel -crop 1254x843+0+0 +repage -background none -gravity northwest -extent 1254x1254 jaw.png
if [ "$1" = light ]; then convert jaw.png -alpha extract -fill black -draw "path 'M655,910 L675,860 Q708,817 739,815 L800,850 L800,1040 L655,1040 Z'" -alpha copy jaw.png; fi
node drape.mjs "$1"
convert raw.png -size 1254x1254 -depth 16 -endian MSB rgb:map.rgb -define compose:args=327.675x327.675 -compose Displace -composite -compose DstOut jaw.png -composite bent.png
convert old.png -crop 1254x760+0+0 +repage \( bent.png -crop 1254x494+0+760 +repage \) -append weave.png
convert weave.png -background "#411a20" -shadow 48x5+5+9 +repage -gravity northwest -crop 1254x1254+5+1 +repage cast.png
convert "$2.png" -alpha extract -morphology Erode Disk:4 -crop 1254x$((1254-$3))+0+$3 +repage -background black -gravity south -extent 1254x1254 -blur 0x7 support.png
convert cast.png \( support.png -alpha copy \) -compose DstIn -composite weave.png -compose Over -composite braid.png
set -e
piece(){ convert source.png -crop "$2" +repage -channel A -fx "$4" +channel -virtual-pixel transparent -define distort:viewport=1254x1254+0+0 -distort SRT "$3" +repage "$1.png"; }
piece bow 268x224+682+465 '127,79 .51 8 819,1127' 'a<.1?0:a'
piece bow-light 268x224+682+465 '127,79 .51 -13 873,1128' 'a<.1?0:a'
```

## Silhouette checks

Fraction of painted braid pixels over the underlying silhouette, using alpha above 128 on both inputs. Compare with [R5](relaxed-support.md). The coat route projects past the rim before turning in. Check this crossing in the full view. These measurements describe projected overlap only.

| y | Bare | Shirt | Vest | Coat |
|---|---:|---:|---:|---:|
|905|31%|38%|38%|78%|
|955|38%|57%|57%|69%|
|980|68%|80%|80%|100%|
|1005|91%|96%|100%|100%|
|1055|100%|100%|100%|100%|

All 53 studio tests, registry, browser and bridge checks passed. The native batch passed 22 layers and 21 combinations including reverse replay. Gold, short and swept reference renders matched byte for byte. Artistic review pending.

## Approval

2027-01-01 workspace clock. The user approved Gate 09 at 85651aca79add619f0fd5bbeff38ab249a4c51e1. Preserve the short and swept styles and both R6 braid and bow pairs. Keep the light pair for bare, shirt and vest views and the raised collar pair for the coat. Reopen changes in a separate revision. Gate 10 is pending.

This decision covers the fitted artwork. Earlier trials and the provisional anatomical guide remain unapproved. Registry entries retain draft status because the lineage includes these inputs. The following hashes pin the reviewed files and supporting evidence.

| Asset | SHA-256 |
|---|---|
| chestnut2-short | b9ffb4446c35b53c1f6e0372e225ddda596e42c9a4c3987d0641c2eb74bf0da3 |
| chestnut2-swept | ab8dbf67b0e0dbdf5195cb5c6ff4e152f0d51044cc1ac7779fe06249cd10819f |
| chestnut6-compare | 3dd4b6c0cbcd59c0fdc72e48a01cc9fde475fac8484e72c0d571ca8c0643b2f6 |
| chestnut6-master | f30f71959fbbb9625dd2b8ffc238c19ed638c1700e589900c573a73ffe6254a5 |
| chestnut6-project | 5a8ec9889b8148cc15b8ef89ba99ce555e0835e0f1f9bd04451233ec3996f364 |
| chestnut6-profile | a82c60b6c504c5cdbd357c98ae5ed4cf6002659e21aa55d24736bfb6dfd4c05b |
| chestnut6-review | d70c2a753331eddfbc8d964d36fd11a9b39b9908e9b2d229488525280d6dd86b |
| chestnut6-assembly | cfa53a3bb188cf627c5f36f8e42a6df7df4e08f6293cbfdda6b188a15e013cc9 |
| chestnut6-bow-light | dcf7322f5f7da2ad93cbd46278c758305b3f3615c768a15c08988e080618edfe |
| chestnut6-bow | 52cb4ed93ea702eecd8ac20dcfbabc8644dd1508a5490475df57184cc29fa9f2 |
| chestnut6-braid-light | aaa4353fbc6f639672d479b443157bd7f170b1f0b4f6c8d69a2bb4dc94a2db12 |
| chestnut6-braid | f84ccb275e4edf0c230fa27508805bd3f76a8b3020fc7d88caf625d92eeaf713 |
| chestnut6-coat-shirt | 15ece449228738cec4de47e2afa722de33d9015ce6ac8e3463a06b6d50acd8b1 |
| chestnut6-edges | bf89b59f357f1a7b7a187fa430d7968ba4bbd6d0f43a39db9c624f4a563ef237 |
| chestnut6-neck | d4c23635972ace0373ba6ee10406f6b34f91a1743cc2c420f747c7a085123cd4 |
| chestnut6-no-accessories | f8dc539b1e1ce5fe331e692a4dd96a987f360f7e207e66822a19e2e8bd86ba8d |
| chestnut6-plain | 0c5e75b535bad579bd66b02841b1c818a60f4a9a32c7d63c69803765b53dfb06 |
| chestnut6-plait | d8b526953cb655dacaabde8e28e19d4a910123e4b607542a5927edd620b8cb3e |
| chestnut6-routes | bdacf6c03ba05c746723d7d0eb2fa3d2ef9d65e73334f2ecb9c40aab58d68041 |
| chestnut6-shirt | 39b5ed07084df318d054b01e7201f4a1b44d4b6890c1dcc8319d7ff54b6d73a0 |
| chestnut6-tied | 7bb02908bafe37babf1dd2cf28a0ed4314a5963a29d4a8e526ee7aaed1799478 |
| chestnut6-unbowed | faa9138f28330bd00c3c09254256739ba04944a7f754348a1b8d4f6de67a6ad3 |
| chestnut6-vest-bow | 6932fc97760de4e087d4e4c7ca527c5d35bac949698894772e7108d7676a5e1c |
| chestnut6-vest | 242ed38106e846abece9c9110cc85e76233c30a8aea9b624dad84de2cc1d157c |
