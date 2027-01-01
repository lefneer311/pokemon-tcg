# Gate 11 · Player portrait

User approved d5f9c4c on feature/painted-avatars and the subsequent named size and tilt controls. Screenshots predate the label change. The user approved Gate 10 at 3bb36e6. The [local player](../AUTHORING.md#player-preview) loads iris-project directly. No live game or save migration.

[Transparent](../assets/front/relaxed/player-r1/subject.png) · [Harbour](../assets/front/relaxed/player-r1/harbour.png) · [Woodland](../assets/front/relaxed/player-r1/woodland.png) · [Restored trail outfit](../assets/front/relaxed/player-r1/trail.png) · [Choices](../assets/front/relaxed/player-r1/choices.json)

[Desktop](../assets/front/relaxed/player-r1/desk.png) · [Phone](../assets/front/relaxed/player-r1/phone.png) · [Game sizes](../assets/front/relaxed/player-r1/slots.png)

Chromium rendered the same 1254 square subject over both scenes. The transparent export matches the approved custom PNG byte for byte. All 768,877 opaque pixels retained their RGB values and all 659,429 clear pixels showed the original backdrop exactly in both renders. The lighthouse stays visible on the left. Check the contrast of the dark coat against the forest, particularly at small sizes. The trail variant uses Honey, vest, light braid without bow, no glasses and 110% eyes raised 10°. Its PNG matched after reload.

Mockups follow public/style.css for versus (340), welcome (128), opponent (84), battle (42) and mobile (32), public/cup-art.js for scorecard (68), roster (48) and bracket (36), plus a 40 pixel profile check. Review face recognition and cropping at native size. Fine jewelry is difficult to distinguish in the smallest circles.

## Original background sources

Two independent ImageGen generations with no input images. Stored at native size. Exact prompts follow.

[Harbour art](../assets/shared/scenes-r1/harbour.png)

> Square 1:1 full bleed original hand-painted 2D animation background, warm analog watercolor and opaque gouache on fine textured paper, sophisticated brushwork, nostalgic sunny adventure illustration, atmospheric depth. Sunlit harbor. Luminous airy cornflower sky with pale warm cumulus, misty sea cliffs, turquoise cove, tiny white sailboat and distant coastal houses. A striped lighthouse on a far promontory at the extreme LEFT near one third height, sunlit terracotta cottage roofs and golden hillside flowers along far right edge. Composition for a portrait backdrop. Empty quiet middle two thirds with reduced contrast and simplified forms, details concentrated along outer edges that remain readable behind a bust. Strong warm upper left sunlight, natural colors. Scenery ONLY. NO person, character, animal, text, frame, symbols or UI.

[Woodland art](../assets/shared/scenes-r1/woodland.png)

> Square 1:1 full bleed original hand-painted 2D animation background, warm analog watercolor and opaque gouache on fine textured paper, sophisticated brushwork, nostalgic sunny adventure illustration, atmospheric depth. Shaded woodland. Deep cool pine green and blue-green valley of tall cedars, luminous late afternoon shafts, atmospheric layers of dark mossy forest. Rugged tree trunks on extreme right, delicate gold leaves and climbing fern at left outer edge, a distant timber footbridge across a turquoise rocky stream at bottom, path through ferns. Keep dark green dominant. Composition for a portrait backdrop. Empty quiet middle two thirds with reduced contrast and simplified forms, details concentrated along outer edges that remain readable behind a bust. Strong warm upper left sunlight, natural colors. Scenery ONLY. NO person, character, animal, text, frame, symbols or UI.
