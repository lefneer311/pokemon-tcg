# 01B • raster fit trial

2026-12-31 (workspace clock). User rejected the vector finish and changed shoulder and torso silhouette. Retain independent parts. Sole input mira-forward-01. First test the mulberry coat front, sleeves and lapels. Hold back lining separately. Keep shoulder height, sleeve seam and open chest fixed. Inspect against the approved portrait and transparency before testing with ivory shirt and knit.

## Coat trial

ImageGen, transparent background, seed and model version unknown. Literal prompt follows.

Paint ONE isolated registration layer for the supplied hand-painted anime portrait, a transparent animation cel. Keep the exact square canvas and absolute alignment of the supplied portrait. Independently illustrate ONLY the visible plum outer coat, sleeves, lapels and raised collar wings in precisely their existing positions, including the gold snaps. Preserve the beautiful nuanced hand-painted watercolor on textured paper, the peach sunlight brushed along the irregular seam of the nearer shoulder, fine brown ink, deep mulberry cel shadows, soft granulating pigment, broken glints, fabric weight and angled folds. No vector shapes. This is the same worn coat in the same asymmetric pose. NOT a product illustration, no zoom or recenter. Most of the square is EMPTY TRANSPARENCY. The upper 51% must be entirely transparent. Left collar starts near (32%,51%), left outside collar tip at (25%,64%), sleeve seam starts around (16%,76%), shoulder descends diagonally to left edge at the very bottom. Far collar from (62%,57%) to (82%,65%). Right shoulder very low, brass snap at (89%,82%). The two coat halves are entirely disconnected by a transparent gap where the neck, shirt and vest go. At bottom edge left coat extends from x=0 to 63%, right from 81% to 99%. No back connecting collar panel. All non-coat regions must be true transparent alpha. No person, skin, hair, glasses, earring, head, neck, inner shirt, sweater, vest, mannequin, hanger, scene, shadow on background or text. Keep bottom cropped exactly as supplied.

[Native transparent coat](../assets/front/mira/wash/coat.png) • mira-coat-wash-01 • 1254 square. Original ImageGen output. The open center and asymmetric sleeve retain the reference's lean. The study includes some collar interior and needs a separate behind-shirt depth solution. It is a visual trial only.

Run node portrait-studio/wash.mjs with ImageMagick. Compare first and last pixels at half opacity in the visible shoulder rows without moving either image. Absolute horizontal deviation for the near side from row 820 has median 1 px and maximum 4. Far side from row 740 has median 2 px and maximum 6. These observations only describe outside edges. They cannot validate chest volume, garment overlap, fine fibers or artistic acceptance. No new assembled portrait or swap test yet. Next test independent shirt and vest fit at the same scale before expanding. Milestone 02 held.

## Wardrobe fit • 2026-12-31

User approved mira-coat-wash-01 at 12a42a5. Test a separately painted ivory collared shirt underneath dark spruce knit, then both under the unchanged approved coat. Inputs for each painting are mira-forward-01 and mira-coat-wash-01. Keep the neck opening transparent. No neighboring pigment. Compare shoulders clothed with and without the jacket and preserve the turned stance. Native alpha PNG, ImageGen, version and seed unknown.

### Shirt prompt

Create one new watercolor clothing layer for animation. Image 1 is the exact pose and style. Image 2 is a separate overlay that will be worn over this layer. Paint ONLY the ivory cotton open collared shirt with sleeves under those clothes. Keep absolute registration in the square frame. Everything above 55% down the square is empty transparent space! No shifting up, no zooming. Retain the exact headless angled shirt shape as if worn by the same slim woman turned toward screen right, her near shoulder high at viewer left. NO person or skin. Neck and chest visible through the unbuttoned shirt must be empty transparency open to the top. No band across neck. Viewer-left collar begins at x42% y56% and goes to x54% y67%. Right collar goes from x61% y61% to x74% y71%. V opening ends at x67% y86%, first button x69% y91%. Complete concealed parts of the cream shirt behind the absent coat and absent V-neck vest. Left shoulder slope from (40%,60%) through (21%,69%) to (10%,83%); sleeve reaches bottom at x4%. Far shoulder from right collar down to (86%,81%), right sleeve reaches bottom at x91%. The shirt is cropped by bottom border. NO plum coat, NO dark vest, no hair, neck, accessories or colors from other layers. Rich late 90s Japanese hand painted anime watercolor, expressive fine brown ink, natural soft warm parchment and biscuit colored cloth folds, upper left golden sun. True transparent alpha background, no text or guides. Keep most of the canvas empty above.

### Vest prompt

One transparent watercolor animation layer in the exact same square registration as Mira in the first image. The second reference is her outer coat for fit ONLY. Independently paint ONLY her very dark spruce green ribbed V-neck sweater VEST (sleeveless slipover) as it would sit on her turned torso. No other garments. Vast empty transparency above. The V is very deep, narrow and offset dramatically toward the RIGHT, point (72%,97%) practically touching the bottom edge, matches the reference. Left neck ribbing runs diagonally from x38% y65% through x55% y80% to x72% y97%. Right ribbing from (71%,74%) through (75%,86%) back to point. EMPTY transparency inside V and outside vest. Near shoulder strap spans from (24%,69%) to (38%,64%) on viewer left, a generous sweeping armhole curving to (36%,100%). Far shoulder strap tiny foreshortened on viewer right from (70%,73%) to (80%,78%) down to (85%,100%). All bottom cropped by square. Paint the whole hidden fabric even where it would be covered by the coat. Top 63 percent of the image completely TRANSPARENT. Soft tactile hand painted Japanese watercolor anime cels, warmly lit from upper left, deep shadow creases, subtle expressive gouache brush texture and fine dark ink. No person or skin or neck, NO white shirt, no coat, no collar behind, no logos, no text. Do not center, enlarge or move the vest. Keep the dramatically rightward turn and the asymmetrical plunging neckline.

### Collar correction

The first stack mira-knit-wash-01 and mira-outer-wash-01 puts a pointed green strap across the ivory right collar. Compare mira-unvested-wash-01. Try an independent replacement vest using only the two approved inputs mira-forward-01 and mira-coat-wash-01. Lower the far strap below the collar.

One transparent watercolor animation layer in the exact same square registration as Mira in the first image. The second reference is her outer coat for fit ONLY. Independently paint ONLY her very dark spruce green ribbed V-neck sweater VEST (sleeveless slipover) as it would sit on her turned torso. No other garments. Vast empty transparency above. The V is very deep, narrow and offset dramatically toward the RIGHT, point (72%,97%) practically touching the bottom edge, matches the reference. Left neck ribbing runs diagonally from x38% y65% through x55% y80% to x72% y97%. Right ribbing from (75%,81%) through (76%,87%) back to point. EMPTY transparency inside V and outside vest. Near shoulder strap spans from (24%,69%) to (38%,64%) on viewer left, a generous sweeping armhole curving to (36%,100%). Far shoulder strap tiny foreshortened on viewer right from (75%,81%) to (80%,83%) down to (85%,100%). All bottom cropped by square. Paint the whole hidden fabric even where it would be covered by the coat. Top 63 percent of the image completely TRANSPARENT. Soft tactile hand painted Japanese watercolor anime cels, warmly lit from upper left, deep shadow creases, subtle expressive gouache brush texture and fine dark ink. No person or skin or neck, NO white shirt, no coat, no collar behind, no logos, no text. Do not center, enlarge or move the vest. Keep the dramatically rightward turn and the asymmetrical plunging neckline. At the viewer RIGHT strap the top edge is LOW and gently rounded. Absolutely no green above y81% on the right. Avoid any pointed tips.

### Wardrobe review

Native 1254 square, transparent. Each assembly uses ImageMagick convert with the named layers in order, -background none -layers flatten PNG32:output.png. No alignment changes or retouching.

| Lower layer | Upper layer | Result |
|---|---|---|
| [Shirt](../assets/front/mira/wash/shirt.png) | [Revised knit](../assets/front/mira/wash/rib.png) | [Inner](../assets/front/mira/wash/inner.png) |
| Shirt | Approved coat | [Without knit](../assets/front/mira/wash/unvested.png) |
| Inner | Approved coat | [All three](../assets/front/mira/wash/dressed.png) |

Keep the first vest, knit and outer trials only as failed collar evidence. The revised knit clears the far collar and exposes the button. The coat preserves the lit near shoulder and the far sleeve drops away. Check the lowered far strap with the coat off, where it sits below the shoulder. The knit is darker olive in the light. The white space between shirt and rear collar still needs depth behind the neck. No torso or back lining is present in these trials. Review drape against [Mira](../assets/front/mira/illustration/forward-01.png) before continuing.

wash.mjs verifies native overlays after PNG32 quantization, half-opacity outer edges from row 820 through the bottom, and no knit at half opacity above row 1000 from column 820 rightwards. These checks do not establish anatomical fit or artistic acceptance. Hold 02.

## Torso and lining • 2026-12-31

User approved the shirt and vest at d79bb56. Use mira-rib-wash-01 as worn in the review. Keep the earlier vest as trial evidence. For Mira forward, paint warm skin and the concealed shoulder girdle using only mira-forward-01 for anatomy and mira-shirt-wash-01 for coverage. No collar or head on torso. Paint the dark mulberry back facing separately using mira-forward-01 and mira-coat-wash-01. Keep it behind skin and inside the coat, absent with coat off. Inspect shirt alone and full stack, each with knit on and off. ImageGen transparent PNG, model and seed unknown.

### Initial torso prompt

Paint a single transparent animation cel, the neck and shoulders base ONLY of this adult woman, exactly registered to the first square watercolor anime illustration. Image 2 is the shirt that will overlay later, do NOT include it. Keep upper 46 percent of square totally empty transparency. No head, no chin, no face or hair, no jewelry, no shirt or jacket or collar. Neck begins at x43% to 64% y46% under absent jaw with a smooth curved top. Precisely match first image's rich warm amber skin, triangular russet cast shadow of the absent jaw down to x55% y63%, golden lit left edge, elegant neck tendons, tiny offset collarbone hollow at (60%,74%). Neck edges at x43% and x61% at y58%, then slope gently outward into slim asymmetric turned shoulders. Important keep entire body INSIDE bounds of absent shirt. Near shoulder slopes left down to (28%,72%) then narrow arm to (18%,100%). Far shoulder slopes steeply right down to (78%,83%) then (84%,100%). Continue to bottom crop, wear discreet strapless tan bandeau covering bust below y90% fully hidden under future shirt. No cleavage. Keep all above y46% EMPTY. Retain exact pose, scale, lighting, fine broken brown ink and delicate hand painted Japanese watercolor cel shading from image 1, textured pigment. No background, labels or guides.

### Lining prompt

Create one tiny isolated hand painted watercolor animation cel on the same transparent square. Only paint the missing BACK INSIDE LINING connecting the two raised collar wings of the plum coat in reference 2, which goes BEHIND the neck in reference 1. One small solid shallow sloping curved band of dark aubergine shadowed fabric with a narrow muted mulberry folded rim along top, fine brown ink, soft granulated Japanese watercolor. Entirely contained within x34% to 69%, y51% to 70%. Absolute registration crucial. Start at x34% y51% on left, run slightly downhill through x52% y53% to x68% y59% on right, then down to x68% y70%, across to x34% y64% and close. No hole, no gap, no wings, no lapels, no rest of coat, no shirt, no figure or skin. Just a small dark shadow fabric band behind the missing neck. Leave over 94 percent of canvas empty transparent including entire top half and bottom quarter. No text, guides or background.

mira-torso-wash-01 crosses the left sleeve at row 910. Retry with the same two approved inputs and a more tucked near arm.

### Second torso prompt

Paint a single transparent animation cel, the neck and shoulders base ONLY of this adult woman, exactly registered to the first square watercolor anime illustration. Image 2 is the shirt that will overlay later, do NOT include it. Keep upper 46 percent of square totally empty transparency. No head, no chin, no face or hair, no jewelry, no shirt or jacket or collar. Neck begins at x43% to 64% y46% under absent jaw with a smooth curved top. Precisely match first image's rich warm amber skin, triangular russet cast shadow of the absent jaw down to x55% y63%, golden lit left edge, elegant neck tendons, tiny offset collarbone hollow at (60%,74%). Neck edges at x43% and x62% at y58%, then slope gently outward into slim asymmetric turned shoulders. Important keep entire body INSIDE bounds of absent shirt. Near shoulder slopes DOWN steeply to (32%,74%) then narrow upper arm to (22%,100%). Entire leftmost 22 percent is EMPTY, do not extend to left edge. Keep upper arm tucked well inside shirt. Left neck edge stays vertical until y63%. Far shoulder slopes steeply right down to (78%,83%) then (84%,100%). Continue to bottom crop, wear discreet strapless tan bandeau covering bust below y90% fully hidden under future shirt. No cleavage. Keep all above y46% EMPTY. Retain exact pose, scale, lighting, fine broken brown ink and delicate hand painted Japanese watercolor cel shading from image 1, textured pigment. No background, labels or guides.

mira-body-wash-01 clears the sleeve but the coat point crosses the neck. mira-lining-wash-01 starts too low at left. Repeat each with its original approved inputs. Narrow the neck slightly at right and raise the left rim.

### Raised facing prompt

Create one tiny isolated hand painted watercolor animation cel on the same transparent square. Only paint the missing BACK INSIDE LINING connecting the two raised collar wings of the plum coat in reference 2, which goes BEHIND the neck in reference 1. One small solid shallow sloping curved band of dark aubergine shadowed fabric with a narrow muted mulberry folded rim along top, fine brown ink, soft granulated Japanese watercolor. Entirely contained within x34% to 69%, y50% to 70%. Absolute registration crucial. Start at x34% y50% on left, run slightly downhill through x52% y52% to x68% y59% on right, then down to x68% y70%, across to x34% y64% and close. No hole, no gap, no wings, no lapels, no rest of coat, no shirt, no figure or skin. Just a small dark shadow fabric band behind the missing neck. Leave over 94 percent of canvas empty transparent including entire top half and bottom quarter. No text, guides or background. The top passes precisely through (490,638) at the left in 1254 square.

mira-facing-wash-01 exposes its left corner. Try a narrower band with the same inputs. Keep the second torso's neck width from Mira and instead put the coat behind exposed skin using body alpha outside shirt coverage as a depth mask.

### Narrow facing prompt

Create one tiny isolated hand painted watercolor animation cel on the same transparent square. Only paint the missing BACK INSIDE LINING connecting the two raised collar wings of the plum coat in reference 2, which goes BEHIND the neck in reference 1. One small solid shallow sloping curved band of dark aubergine shadowed fabric with a narrow muted mulberry folded rim along top, fine brown ink, soft granulated Japanese watercolor. Entirely contained within x37% to 69%, y50.5% to 70%. Absolute registration crucial. Start at x37% y50.5% on left, run slightly downhill through x52% y52% to x68% y59% on right, then down to x68% y70%, across to x37% y64% and close. No hole, no gap, no wings, no lapels, no rest of coat, no shirt, no figure or skin. Just a small dark shadow fabric band behind the missing neck. Leave over 94 percent of canvas empty transparent including entire top half and bottom quarter. No text, guides or background. The top passes precisely through (490,639) at the left in 1254 square.

mira-back-wash-01 landed too low. Retained mira-facing-wash-01 for review. Its upper left corner rises roughly seven pixels above the coat seam. Check this junction when the hair is available. The first torso and both unused lining trials are excluded from assembly.

### Torso fit review

Each name below denotes mira-NAME-wash-01 in assets.json with exact input digests in the corresponding rows. Default pigments only. ImageMagick PNG32 source-over at 1254 square. The front export uses coat DstOut (body DstOut shirt) so the far point sits behind the exposed neck. No edits to the approved files. Run node portrait-studio/wash.mjs to reproduce the depth and overlay comparisons. The review PNGs are single painted layers or assemblies. Pigment and jaw shadow remain baked into the torso trial. The hidden lower edge has a neutral modesty band.

| View | Back to front |
|---|---|
| [Shirt](../assets/front/mira/wash/base.png) | body, shirt |
| [Vest](../assets/front/mira/wash/sweater.png) | body, shirt, rib |
| [Coat](../assets/front/mira/wash/jacket.png) | facing, body, shirt, front |
| [All](../assets/front/mira/wash/complete.png) | facing, body, shirt, rib, front |

The shoulder line follows the approved clothing. Check the offset collarbone hollow and raised left rim. The curved neck top is an overlap for the future jaw. No head fit or production approval implied.

## Fixed torso refit

User selected mira-torso-wash-01 at 99c8c8a and rejected the narrow arm, vest fit and collar junctions. Keep this torso unchanged. Paint a new ivory shirt around that arm with neck clearance from mira-torso-wash-01 and mira-shirt-wash-01. Fit dark green knit to the new shirt with the coat absent. Test an uninterrupted rear stand on mira-coat-wash-01 behind the neck. No adjacent skin or garments in paint. Compare shirt alone, sweater, jacket and all. ImageGen transparent, seed and model unknown.
First shirt leaves a gap at right. Retry with same inputs and a straight inner collar edge.
Second shirt crosses arm. Repeat same inputs with more sleeve ease.

Use linen with an independent warm tan rear shirt stand behind the neck to complete the inside turn. Input mira-torso-wash-01 and mira-shirt-wash-01. Poplin left shoulder misses. For vest use mira-torso-wash-01 and mira-rib-wash-01 with measured linen seams.
Stand too shallow. Same inputs for deeper inner fold.
Fold corners exposed. Repeat same inputs with a taller swatch.
Coat refit using mira-coat-wash-01 and mira-torso-wash-01. Broaden outer sleeves and lower far wing over shoulder.

### Refit evidence

The torso is the user's first painting selection, unchanged. The previous approval of garment appearance does not establish fit. Exclude the second body and old assemblies from new work. The vest is now higher at both straps. The new coat is broader and its lapels partly cover the knit. Review that change against Mira before proceeding. No head or hair in this test.

All names expand to mira-NAME-wash-01. See assets.json for the direct ordered inputs, hashes and original PNGs. Use ImageMagick convert with virtual pixels transparent and -distort SRT on these separate raster sources. The parameters are source anchor, uniform scale, rotation in degrees and destination anchor. The viewport for fold is 1254x1254+0+0 with +repage. Torso and linen remain at native coordinates.

| Source | Export | Parameters |
|---|---|---|
| fold | under | 990,670 1 30 823,840 |
| wool | pullover | 460,815 1.18 3.96 455,777 |
| lining | bridge | 425,640 0.78 6.8 496,635 |
| plum | overcoat | 730,702 1.07 5 757,730 |

Use source-over on transparency, PNG32. The registered fold is the inside of the shirt behind the neck. The earlier stand and inside samples are unused. The rear coat stand moves with the coat. No exposure mask on the torso.

| Native view | Back to front |
|---|---|
| [Plain](../assets/front/mira/wash/plain.png) | under, torso, linen |
| [Casual](../assets/front/mira/wash/casual.png) | plain, pullover |
| [Formal](../assets/front/mira/wash/formal.png) | bridge, plain, overcoat |
| [Winter](../assets/front/mira/wash/winter.png) | bridge, plain, pullover, overcoat |

wash.mjs checks the four exports, half-opacity continuity between outer edges from row 805 without coat and 738 with coat, sleeve clearance from row 850 and coat edges. Fit and watercolor character need human review.

### Literal prompts

#### linen

Paint only a replacement ivory cotton open-neck shirt on transparency as a registered wardrobe layer. Image 1 fixed anatomy for fit. Image 2 shirt for watercolor texture, lighting and EXACT placement, but correct the fit. Keep square framing top 57% completely empty. NO BODY OR SKIN, no neck. Tailor wider loose sleeves especially viewer LEFT so the shirt fully covers image 1's entire arm. Left shoulder from x39% y61% down to x21% y65% and x10% y73%, reaches x2% by y90%. Right sleeve to x94% at bottom. Keep elegant slim flat chest. Redraw collar naturally wrapping around base of neck, left back edge x40% y59%, right back edge x59% y62%, open V to x65% y85%, first button x66% y91%. Small neat pointed collar lying flat, no sharp stubs sticking out at back. Transparent opening, absolutely NO fabric bridging the gap at back of neck. Restrained natural folds, delicate fine warm brown hand ink, Japanese anime watercolor with glowing peach sunlight on left. Cropped at bottom as in ref 2. No other garments, text, guides or background.

#### cotton

Paint only a replacement ivory cotton open-neck shirt on transparency as a registered wardrobe layer. Image 1 fixed anatomy for fit. Image 2 shirt for watercolor texture, lighting and EXACT placement, but correct the fit. Keep square framing top 57% completely empty. NO BODY OR SKIN, no neck. Tailor wider loose sleeves especially viewer LEFT so the shirt fully covers image 1's entire arm. Left shoulder from x39% y61% down to x21% y65% and x10% y73%, reaches x5% by y90%. Right sleeve to x94% at bottom. Keep elegant slim flat chest. Redraw collar naturally wrapping around base of neck, left back edge x40% y59%, right back edge x58% y61%, open V to x65% y85%, first button x66% y91%. Small neat pointed collar lying flat, no sharp stubs sticking out at back. Transparent opening, absolutely NO fabric bridging the gap at back of neck. Restrained natural folds, delicate fine warm brown hand ink, Japanese anime watercolor with glowing peach sunlight on left. Cropped at bottom as in ref 2. No other garments, text, guides or background. Critical: the RIGHT inner collar must descend almost VERTICALLY along the neck, edge from (730,765) to (736,862) to (780,940). Generous solid dark tan inner collar facing here, with no outward scoop, no gap. Leftmost sleeve reaches x4% at bottom.

#### poplin

Paint only a replacement ivory cotton open-neck shirt on transparency as a registered wardrobe layer. Image 1 fixed anatomy for fit. Image 2 shirt for watercolor texture, lighting and EXACT placement, but correct the fit. Keep square framing top 57% completely empty. NO BODY OR SKIN, no neck. Tailor wider loose sleeves especially viewer LEFT so the shirt fully covers image 1's entire arm. Left shoulder from x39% y61% down to x19% y64% and x8% y72%, reaches x2% by y90%. Right sleeve to x94% at bottom. Keep elegant slim flat chest. Redraw collar naturally wrapping around base of neck, left back edge x40% y59%, right back edge x58% y61%, open V to x65% y85%, first button x66% y91%. Small neat pointed collar lying flat, no sharp stubs sticking out at back. Transparent opening, absolutely NO fabric bridging the gap at back of neck. Restrained natural folds, delicate fine warm brown hand ink, Japanese anime watercolor with glowing peach sunlight on left. Cropped at bottom as in ref 2. No other garments, text, guides or background. Critical: the RIGHT inner collar must descend almost VERTICALLY along the neck, edge from (730,765) to (736,862) to (780,940). Generous solid dark tan inner collar facing here, with no outward scoop, no gap. Generous roomy billowing sleeves wide over left shoulder. High shoulder at x20%,y64%. Left edge at bottom x1%. Left collar begins x38% y57%.

#### stand

Single tiny separate back-of-neck shirt lining for a watercolor paper doll. Transparent square canvas. ONLY a solid short band of warm tan ochre shadowed cotton fabric running BEHIND the absent neck at the height of the open collar. Use references ONLY for registration and color. Entire band contained between x43% and x65%, y64% and y74% of canvas. Left end at x43%, y64%, right end x65% y66%, bottom edge at y74%. Small solid horizontal strip with slight curve, plain warm medium caramel cotton in deep shadow with delicate fine brown ink and soft granulation. No holes. No shirt front, no sleeves, no collar points, no neck or body. Everything else completely transparent. Over 97% of canvas empty.

#### fold

Single tiny separate back-of-neck shirt lining for a watercolor paper doll. Transparent square canvas. ONLY a solid deep band of warm tan ochre shadowed cotton fabric running BEHIND the absent neck at the height of the open collar. Use references ONLY for registration and color. Entire band contained between x43% and x65%, y61% and y77% of canvas. Left end at x43%, y61%, right end x65% y62%, bottom edge at y77%. Small solid horizontal strip with slight curve, plain warm medium caramel cotton in deep shadow with delicate fine brown ink and soft granulation. No holes. No shirt front, no sleeves, no collar points, no neck or body. Everything else completely transparent. Over 95% of canvas empty. Make it deep, 290 pixels across by 190 pixels high. Solid shadow brown.

#### inside

Square transparent animation cel. Paint ONLY the small ochre brown inner fabric facing behind the absent shirt collar of image 2. One solid block of warm biscuit shadow watercolor pigment, fine ink. Almost square, 250px wide and 220px high, centered at x51%, y70% of the 1254 square. Top slopes down toward right. No skin, no person or neck or shirt or sleeves, no text, nothing else. Entire rest empty transparent.

#### wool

Repaint image 2, a single transparent hand painted watercolor anime dark forest green sleeveless V neck wool sweater vest layer, to fit shoulders in image 1 in EXACT SAME square frame. Correct the badly dropped shoulder straps of image 2! Raise both to sit right atop shoulders. Viewer LEFT broad strap starts (x20% y68%) and reaches (x36% y62%) along shoulder slope. Flat armhole with NO visible inside or dark aperture, the entire viewer left arm area is transparent. Low V from x36% y62% through x41% y75% to x66% y97%. Viewer RIGHT strap begins much HIGHER at x71% y69%, ends at x81% y73%, ribbing curves outside right collar to x74% y78%, descends to point x66% y97%. Both straps wide and solid to tops of shoulders! Sleeveless. No holes within fabric. Natural folds over flat torso. Fine ribbed trim, rich dark granulating pigment with upper left ochre sunlight, soft shadows. No shirt, skin, person, background or text. Upper 61% of frame entirely transparent. Bottom cropped.

#### plum

Repaint ONLY the two halves of this loose plum watercolor coat as in image 1, same square placement, colors, lighting and exact details, but slightly roomier to fit heavy sweater. CRITICAL extend both shoulders outward and UP. Right collar must join directly to shoulder WITHOUT any notch or dip, continuous fabric. Far shoulder on viewer RIGHT from collar tip at (82%,62%) rises to cover the underlayer at (90%,66%), sleeve extends off right edge by y84%. Left shoulder high at (18%,64%), billowing left sleeve exits left edge by y80%. Keep same lapels and brass hardware, iridescent ochre glints and painterly soft watercolor fabric. Left inner collar starts at x39% y51%, right inner collar at x60% y56%. Entire center is cut away transparent from top through bottom. No neck, no shirt, no vest, no skin, no back band. Transparent square with top 50 percent EMPTY. No text.
