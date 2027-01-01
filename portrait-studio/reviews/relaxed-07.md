# Gate 07 · Amber facial features R1

[Full outfit](../assets/front/relaxed/face-r1/assembly.png) · [Without vest](../assets/front/relaxed/face-r1/no-vest.png) · [Without coat](../assets/front/relaxed/face-r1/no-coat.png) · [Shirt](../assets/front/relaxed/face-r1/shirt.png) · [Doll alone](../assets/front/relaxed/face-r1/bare.png) · [Before](../assets/front/relaxed/coat-r1/assembly.png)

Remove [eyes](../assets/front/relaxed/face-r1/no-eyes.png), [brows](../assets/front/relaxed/face-r1/no-brows.png), [nose](../assets/front/relaxed/face-r1/no-nose.png) or [mouth](../assets/front/relaxed/face-r1/no-mouth.png). The [review record](../assets/front/relaxed/face-r1/review.json) also includes one-sided omissions.

## Source and fit

2027-01-01 UTC on feature/painted-avatars. Continued after coat acceptance at 94b7f4a. Original [sheet](../assets/front/relaxed/face-r1/source.png) using only plum-assembly. ImageGen transparency enabled. Model version, seed and separate rights clearance unknown. No imported third-party artwork. See face-source through face-review in assets.json. Literal prompt follows.

> Create a high resolution transparent facial feature decal sheet ONLY, for the adult woman in this reference. Zoom into JUST the features to fill the square canvas. No head or face outline, no ears, no skin base, no clothes, no hair, no accessories. Pure transparent space separates the 6 individual painted elements. Top row two separate dark espresso eyebrows, full natural and expressive with tapered outer ends and fine strokes, one slightly raised. Second row two beautiful matching almond eyes, both looking directly out at viewer, warm ivory opaque whites, rich hazel brown irises with copper amber lower crescents and single warm white catchlights, dark pupils, graceful dark tapered lashes, subtle upper lid crease. Third row center small understated nose, a single thin tapering nose bridge gesture, warm terracotta angular cel shadow on right of nose, tiny dot of sunlight on nose tip, delicate nostril marks. Bottom center soft confident closed-mouth smile, a single expressive fine slightly asymmetrical warm umber ink line, barely there muted apricot wash under lower lip. All features separated floating on transparent, no surrounding skin. Almost frontal. Mature natural proportions in the style of finely drawn classic Japanese adventure anime cel illustration. Fine warm charcoal brushwork, delicate dry watercolor pigment texture. Light from upper left. Restrained and charming, no makeup, no pink blush, no decorative elements. No text.

All six pieces are independent front layers. Fit to the native relaxed-r1 landmarks using the transforms below, then import into Krita 5.2.9 over the locked reference. See face.kra for the source and fitted paint and project.json for the sealed clothing stack. ImageMagick SRT values give crop, local pivot, horizontal and vertical scale, clockwise degrees and destination. Remove faint residue and reduce the opacity of pale lip and nose washes so the face planes show through.

```
piece brow-l 590x260+0+0 '520,214 .305,.24 8 586,433' 'a<.10?0:a'
piece brow-r 600x260+654+0 '70,213 .296,.23 7 680,439' 'a<.10?0:a'
piece eye-l 550x275+0+268 '335,153 .365,.32 1 517,486' 'a<.08?0:a'
piece eye-r 550x275+704+268 '217,153 .345,.31 4 744,499' 'a<.08?0:a'
piece nose 240x400+500+550 '112,305 .335,.28 4 619,603' 'a<.1?0:a*(r>.99?.85:r>.8?.65:.95)'
piece mouth 560x180+345+1010 '281,110 .263,.215 7 618,677' 'a<.1?0:a*(r>.82?.53:1)'
```

Viewer left is the near side. Narrowed both outer lash spans after the first preview while keeping the far eye slightly smaller. The pupil centers remain at (517,486) and (744,499). Chose warm amber, raised brows and a restrained closed smile for a direct, approachable expression. Material A masks for irises and brows are provisional and disabled. Color review belongs to Gate 10.

Use tools/fit_batch.py with project.json, profile.json, fresh export and --review folders. Cases 000–005 include the blank doll and five dressed or bare face combinations. Cases 006–013 remove feature groups and individual eyes and brows. Cases 014–017 restore the approved outfits without any facial paint. Contact checks guard coordinates. Protected polygons and independent pixel comparisons guard against pigment leaking between layers. Judge apparent gaze and expression visually.

All 18 cases passed forward and reverse. All four no-face outfit PNGs matched approved files byte for byte. Registry, 37 Node tests, browser, bridge and batch checks passed. Provisional Academy scores of 2 each for style (tapered lashes and pigment), light (paired upper-left glints), identity (continuous original base), composition (clear gaze at 340 px), technical output (native transparent layers) and provenance (registered source). Artistic approval, in-game readability and accessory fit pending. Hold Gate 08.
