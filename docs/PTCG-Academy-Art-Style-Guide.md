# PTCG Academy — Art Style Guide
Version 0.1 · Draft for approval · December 30, 2026
Companion to the Story-Mode Artwork Requirements Audit (branch feature/story-mode, audited commit 0b13f6607c904909470fde4ec0633cad29f95d04).

## 1. Creative vision

**Working style name: Sunlit Analog Adventure**

A nostalgic, cinematic, hand-painted anime adventure with the warmth and craftsmanship associated with late-1980s and 1990s cel animation. A bright, tangible world of coastal towns, forests, mountain paths, modest homes, card shops, research laboratories and friendly competition; everyday analog technology coexists with imaginative scientific inventions. The world feels lived-in, hopeful, adventurous, and occasionally mysterious rather than glossy, hyperrealistic, or relentlessly dramatic.

The artwork should feel like different shots from the same animated production, not a collection of unrelated generation styles. Character and background art use complementary techniques: crisp, expressive cel-painted figures against richer, softly painted surroundings. Illustrate original scenes and character designs; use the user-provided images as visual-language references, not as a request to duplicate their subjects, compositions or specific existing game assets.

### Creative pillars

1. **Adventure through believable places.** Roads lead somewhere; buildings, furnishings and props have practical purposes. Natural geography creates a sense of exploration.
2. **Human warmth.** Characters convey personality, interests, age, energy and occupation through posture, expression, silhouette and wardrobe rather than visual excess.
3. **Analog craftsmanship.** Drawn linework, decisive shadow shapes, delicate pigment variation and practical retro technology convey an era, not a retro filter.
4. **Cinematic clarity.** Every shot has a readable focal point, deliberate framing and purposeful lighting. The art complements the card-game interface rather than fighting it.
5. **Consistent world, varied moods.** Bright daylight is the default. Twilight, deep shade and restrained orange/olive palettes enrich moments that deserve atmosphere.

## 2. Reference images and interpretation

The three supplied references are retained as separate, immutable style inputs. Attach the applicable images to future image-generation calls; file identifiers below point to the user's saved reference files. Do not use all three blindly for every request. Prompt the specific qualities to retain, not the objects to reproduce.

| ID | Reference file | Observed visual language | Intended influence |
|---|---|---|---|
| R1 | [image(20261230-155705).webp](https://chatgpt.com/library?file_id=libfile_7b29bfd171688191a3c295abbb6e40e0&account_id=personal) | Wide, vivid blue sky, cumulus clouds, turquoise sea, layered sandstone cliffs, irregular vegetation, terracotta roofs, winding streets, detailed foreground and atmospheric distance. | Primary environment reference. Establish outdoor palette, landscape scale, geography and spatial depth. |
| R2 | [image(20261230-155736).webp](https://chatgpt.com/library?file_id=libfile_8030345fe428819198b225d50e64bc08&account_id=personal) | Fine drawn contour lines, natural proportions, crisp directional cel shadows, pale textiles, analog furnishings, sunlit interior, architectural framing, detailed but controlled plants and clouds. | Primary character and narrative reference. Establish figure treatment, interiors, material texture and intimate everyday life. |
| R3 | [image(20261230-155747).webp](https://chatgpt.com/library?file_id=libfile_4212d239caf88191bdc57ead11810f24&account_id=personal) | Strong compositional curves, bold graphic shadows, muted olive/charcoal, ivory, rust-red, orange sunset, analog gauges, subtle printed-grain finish. | Secondary cinematic accent. Use for dramatic rival sequences, industrial settings, transport, labs and evening shots. Avoid applying its sepia-like palette to routine scenes. |

The visual traits above come from direct inspection of the provided images. No separate text prompts accompanied the three images in the current message; the earlier audit's asset-specific prompt cues serve as the subject baseline. Add any original reference prompts to this document if supplied later.

## 3. Rendering rules

| Dimension | Standard | Avoid |
|---|---|---|
| Medium | Hand-drawn 2D animation artwork; painted watercolor/gouache-like backgrounds; cel-painted figures. | 3D CGI, photographic skin, photobashing appearance, pixel art, chibi icon style. |
| Character lines | Dark navy, warm charcoal or dark local color; clean, expressive contours; thin interior details and slightly heavier silhouette. | Uniform thick black outlines, scratchy overworked linework, glowing outlines. |
| Character shading | Flat local color plus one clearly shaped shadow and restrained secondary shade/highlight; purposeful hair highlights. | Airbrushed facial gradients, plastic skin, high-gloss rendering, complex rim lighting. |
| Background paint | Broader painterly shapes with selective fine detail; irregular, organic texture; smooth atmospheric transitions appropriate to distance. | Uniform edge sharpness, procedural repetition, every leaf individually outlined, photorealistic texturing. |
| Light | One dominant directional source; warm sun and cooler reflected shadow, believable cast shadows. | Contradictory shadows, excessive bloom, rainbow rim lights, crushed blacks. |
| Materials | Matte painted metal, cotton, canvas, paper, glass, wood, glazed ceramic, worn stone, analog instruments. | Chrome everywhere, glossy vinyl skin, generic sci-fi holograms. |
| Texture | Fine, subtle pigment/print texture primarily on narrative illustrations and scenery, clean at small scale. | Heavy VHS artifacts, film scratches, fake aged borders, global noise on UI assets. |
| Story mood | Optimistic, inviting, thoughtful, purposeful; age-appropriate expressiveness. | Hypersexualized designs, grimdark excess, horror gore, generic battle spectacle. |

Characters should be visually separable from the background. Backgrounds should retain a sense of painterly craftsmanship even when they contain no characters. Keep line edges and silhouettes crisp; do not apply blanket blur, desaturation or vintage processing.

## 4. Color system

The colors below are **proposed working swatches**, visually inferred from the references, not digitally sampled or exact reproduction requirements. Use local color variation; the same palette need not appear in every image.

### Default palette — sunlit adventure

| Role | Swatch | Hex | Use |
|---|---|---|---|
| Clear sky | Azure | #238ED5 | Outdoor sky and clear daylight |
| Distance/light | Pale sky | #B9DDF0 | Atmosphere and distant hills |
| Cloud highlight | Warm white | #FFF3DF | Sunlit clouds and fabric |
| Sea | Ocean teal | #177F9F | Water, coastal and aquatic scenes |
| Greenery | Emerald | #22885B | Vegetation, outdoor clothing |
| Greenery shadow | Forest | #14533F | Deep foliage shade |
| Sunlit rock | Sandstone | #D7C8A2 | Cliffs, paths, walls |
| Roof/accent | Terracotta | #B96D43 | Roofs, earthy objects, warmth |
| Cool shadow | Slate blue | #526D82 | Shaded surfaces |
| Character ink | Blue-charcoal | #29353F | Character line work |
| Interior neutral | Linen | #E8DDC5 | Walls, cotton and paper |

### Secondary palette — analog twilight

| Role | Hex | Use |
|---|---|---|
| Tangerine sunset | #E99A60 | Evening sky and warm light |
| Ivory | #E9D6AC | Coats and worn painted machinery |
| Olive gray | #72796A | Industrial forms and controls |
| Deep charcoal | #343B36 | Frame, shadow, structural silhouettes |
| Oxide red | #A94D36 | Intentional accent, machinery |
| Cool steel | #85939B | Equipment and secondary shadow |

### Palette discipline

- Outdoors: clear, vibrant natural colors with distance progressively lighter/cooler. Keep nearby vegetation richer than distant foliage.
- Indoors: cream, wood, muted sage, pale blue and a few personal colored objects; natural window light preferred.
- Caves and industrial settings: subdued local colors with a warm lamp or cool daylight aperture, not universally orange.
- Night and rival scenes: cool navy/teal or olive/umber bases with warm intentional accents.
- Portraits: one dominant wardrobe hue, one secondary hue, one small accent, believable skin/hair tones.
- Product art: type-associated accent colors may be brighter, but keep the same painted illustration language and restrained packaging structure.
- No blanket sepia, excessive saturation, neon gradients or modern esports aesthetic.
- Color coding must be reinforced by shape/motif; critical game-state information remains in accessible UI.

## 5. Character art standards

Use R2 as the primary style reference, R3 for serious expressions or dramatic posture. Characters should have natural anime anatomy rather than miniature or exaggerated mascot proportions. Distinguish age, face shape, complexion, build, nose, eyebrows, jawline, hairstyle and expression. Wardrobe is practical late-20th-century adventure clothing with individual personality. Technology/accessories should look usable.

- Vary head direction across the roster. Aim for a roughly even mix of slight turns to the viewer’s left, slight turns to the viewer’s right, and frontal poses. Let the gaze follow the pose or meet the viewer naturally.
- Give later opponents more competitive energy through expectant grins, determined expressions, and gestures that suit their role. A military trainer might salute with a stern expression. A scientist’s glasses can catch a monitor reflection that obscures their eyes when the silhouette and expression still read at thumbnail size.
- Use backgrounds that reflect where each encounter happens. Keep scenery quiet around the face and vary adjacent portraits enough that the early journey feels like a progression through distinct places.
- Heads remain centered in a consistent scale across the roster; entire hair silhouette and both eyes visible; no important details near circular crop edge.
- Stage portrait camera: approximately eye-level, head and shoulders; no dramatic fisheye, foreshortened hands or low-angle hero exaggeration.
- Aim for head/face within central 70% of canvas; leave roughly 10% breathing room above hair and at edges. Extend shoulders slightly beyond portrait bottom if useful.
- Background: transparent preferred for mounted portraits, or flat/muted neutral if approved. Never bake in circular masks, frames, names, logos or versus effects. Transparency should be real alpha, not checkerboard pixels.
- Each character has a stable core: identity, facial proportions, hairstyle, skin, outfit, recurring motif, palette, base expression. Additional expressions or poses edit the approved reference, not regenerate identity from name alone.
- Major and minor characters share anatomy and rendering treatment; major rivals receive intentional wardrobe/pose variation, not a different rendering style.
- Do not imitate existing game character likenesses; for canonical-character slots, use authorized artwork where available or original role-based designs with clearly distinct faces, costumes and silhouettes. Roster names are lookup keys.

### Character design record

For every character, keep a brief containing asset ID, narrative role, approximate age range, face silhouette, hair shape/color, skin tone, distinctive accessory, wardrobe layers/materials, three palette colors, personality, default expression, approved reference path, and disallowed changes. Record intentional accessibility details or character-specific traits without making stereotypes the visual shorthand.

## 6. Environment and narrative standards

### Regional landscapes — R1 dominant

- Establish foreground, midground, distance and sky. Use winding paths, rooftops, tree lines and shoreline to lead the eye into the world.
- Near forms: larger, clearer, more saturated; middle: readable architectural blocks and natural variation; far: reduced contrast, cooler color, simplified edge detail.
- Sky is a real compositional element: richly blue but not electric neon, large irregular cumulus clouds, shadowed blue-gray cloud bases when appropriate.
- Lush, dense but varied foliage; angular rocky strata; visibly constructed roads, stairs and roofs. Avoid cloned trees/houses and impossible geography.
- Standard widescreen shot: 16:9, eye-level or slightly elevated establishing view, one dominant focal area, low visual complexity in intended UI overlay zone. Use alternate shots for interiors, battle venues and dialogue.
- Towns feel inhabited through modest practical details (benches, gardens, pipes, bicycles, awnings, weathering), rather than enormous invented landmarks.

### Interiors and everyday narrative — R2 dominant

- Use windows, door frames and foreground props for composition. Natural side/window light creates graphic shadows across furnishings and floors.
- Include a few specific era-consistent objects: cassette player, radio, card binder, desk lamp, paper notebooks, analog clock, enamel mugs, cabinets, older computer equipment. Avoid filling every surface.
- Keep realistic scale and perspective. Original layouts; no copying a reference scene.
- Pose a character naturally within the story action rather than using every scene as a posed portrait. When a scene is reusable across dialogue, generate character-free background and separate character layer.

### Laboratories, arenas, vehicles and rivals — R2 with selective R3 influence

- Analog-inspired control surfaces, switches, indicator needles, chunky knobs, cathode-ray displays, metal frames; imaginative but grounded.
- Strong window shapes and framing, limited tonal groupings, a deliberate warm/cool contrast. Use tense framing only when story stakes warrant it.
- Maintain readable shadows and practical geometry; not cyberpunk, not digital HUD artwork. No fabricated legible UI text.
- Arenas are places for card competitions, not automatically creature combat stadiums; keep tables, spectator areas and walking paths plausible.

### Overlay composition

Future backgrounds need actual renderer hooks. Until UI placement is confirmed, reserve lower 25–30% for quiet low-detail material and lateral margins for responsive crops; make critical features visible within central 80%. For a full-screen VS graphic, keep two side columns and center space available for portraits and animated effects. Do not bake text, maps pins, buttons, gradients specific to UI, characters intended to move, or decorative borders into the background. Validate overlay safe zones against the actual implementation.

## 7. Product art and accessories

### Original deck products and booster packs

Treat original packages as physical collectibles illustrated in the same world: matte box surfaces, restrained printed illustration, simple dimensional edges, a controlled highlight. A booster wrapper should read as flexible foil, with crimped ends and a narrow silhouette. A box should read as rigid rectangular packaging. Use frontal or consistent shallow three-quarter view with a subdued contact shadow if necessary, no clutter or backdrop.

Artwork should use original elemental scenes and abstract motifs: emerald forest, stormy blue sea, sandstone strata, electric arcs, violet astral rings, ember glow. Keep one oversized readable theme. Leave space for approved typography applied separately, rather than garbled generated text. No protected logo recreation, official package reconstruction or existing card illustrations. Authentic historical product images should be sourced from the user's authorized collection and retained unchanged, not recolored to match the guide.

### Coins, badges, card backs, and optional stickers

- Coins/badges: crisp original engraved/enamel motif, geometric simplicity, restrained metal highlights; center with consistent margins. Readable at 24–48 px. No baked base UI or duplicate status states.
- Card backs: vertically symmetric original composition with clear borders, single motif, restrained accent colors. Face-down cards should not accidentally communicate hidden card identity. Keep original authorized historical assets separate.
- Stickers: simplified version of the style with clear expressions and two-tone cel shadows; transparent background and no baked captions (localized separately).
- Maps: illustrative terrain with layered color and top-down or consistent elevated view; no baked route labels/pins. Register landforms to existing coordinate system, and inspect alignment with actual routes. Do not replace the map with a generated geographic layout that breaks interaction.

## 8. Technical production specification

These are recommended source/export targets rather than hard constraints of the generator or current renderer. Generate at the nearest supported size, then crop/resize to exact output proportions while maintaining the safe zone. Do not upscale simply to claim fidelity.

| Asset | Master target | Deployment target | Format | Implementation |
|---|---|---|---|---|
| Trainer portrait | 1024×1024 or higher | 768×768 (1:1) | PNG/alpha WebP | Existing trainers/ mount |
| Full-body character sheet | 1536×2048 or higher | Reference-only | PNG | Not runtime |
| Deck box | 1152×1536 | 768×1024 (3:4) | PNG/alpha WebP | Existing decks/ mount |
| Booster pack | 1152×1536 | 768×1024 (3:4) | PNG/alpha WebP | Existing packs/ mount |
| Scene background | 1920×1080 or higher | 1920×1080 or 1600×900 | WebP opaque | Future hook |
| Regional map | 2400×1800 | 1600×1200 (4:3) | WebP opaque | Future hook; pin coordinates |
| Badge / coin | 1024×1024 | 512×512 | PNG/alpha WebP | Future hook |
| Card back | 1000×1400 | 750×1050 (5:7) | PNG/WebP | Future hook |
| Custom deck cover | 960×1296 | 720×972 (20:27) | WebP | Future hook |
| Sticker | 512×512 | 256×256 | PNG/alpha WebP | Future hook |

Use embedded sRGB color profile or standard sRGB export, no watermarks. Optimize after visual approval; target roughly 100–350 KB portrait WebP, 100–400 KB product WebP, 250–700 KB environment WebP when quality permits; PNG can exceed these goals where necessary. No hard size cap inferred from source; review actual performance.

Current app: physical path /mnt/vApps/ptcg-academy/assets, mounted read-only as /assets; one direct child asset per trainer/deck/pack ID, lowercase hyphenated names, png/jpeg/jpg/webp accepted. No _hires story variants or SVG overrides. Duplicate extensions for a single key can be ambiguous. Restart container and reload client; verify /api/card-art. Large masters and prompt/reference files stay outside runtime mount. Existing app displays portraits at about 40/84/up to 340 px and products at about 108×144 px: inspect both full size and those thumbnails. See companion audit for complete names and source references.

## 9. Prompt system (copyable)

Each generation prompt is composed of five controlled blocks:
1. Shared master style (lock once approved).
2. Asset-specific preset (choose one).
3. Narrative subject brief (from inventory or character record).
4. Composition and technical output.
5. Negative constraints and continuity. Keep stable wording, references and approved examples across batches; record model/version and actual settings. Do not assume seed alone guarantees identity.

### A. Master art-direction prompt — prepend to every original generation

> Create original artwork for a nostalgic collectible-card adventure set in a warm, believable late-20th-century analog world. Use a hand-drawn 2D animated-film visual language: crisp expressive cel-painted characters with natural human proportions, carefully shaped flat shadows, delicate dark-local-color linework, and richly hand-painted watercolor/gouache-like backgrounds where applicable. Convey warmth, discovery, and understated cinematic storytelling. Use coherent directional lighting, warm sun and cooler shadow, restrained material texture, carefully controlled color, and a clear focal point. Render at the level of a finished animation production illustration, not photorealism or modern glossy game art. Use the supplied style references for rendering, palette, and atmosphere only; invent the scene and design rather than reproducing their composition or existing game assets.

### B. Default exclusion block — append as appropriate

> No photorealistic or 3D rendering, plastic skin, excessive gradients on figures, chibi proportions, thick uniform comic outlines, generic vector avatar look, pixel art, modern mobile-game gloss, esports graphics, heavy bloom, artificial VHS/sepia filters, excessive noise, watermarks, unintended lettering, protected logos or recognizable existing game-character/package designs. Avoid copied reference composition, duplicated background objects, inconsistent anatomy, broken perspective and abrupt style changes. Preserve any approved character features exactly; do not add unnecessary props, borders or UI.

### C. NPC portrait preset

> One original character, square 1:1 head-and-shoulders collection portrait, eye-level camera, slight three-quarter view, face centered with generous circular crop safety, coherent cel shading, subtle hair highlights, clear expressive eyes, a practical distinctive outfit, no hand gestures or large props obscuring the face, no text, no frame. Transparent background (real alpha) or a simple neutral matte only if requested. Reference R2 for figure rendering; preserve the approved roster portrait treatment and consistent head scale.

Example subject brief — bug-catching hobbyist:

> Young enthusiastic woodland insect hobbyist, warm tan field vest over a moss-green shirt, short wavy dark brown hair, freckles, an inquisitive smile, small specimen notebook tucked into the vest. Design a unique face and silhouette. Bright side light, gentle cool shadows; forest green, ochre, linen accents. File key trainers/bug-catcher-sam.png.

Example subject brief — paleontology enthusiast:

> Adult amateur paleontologist, distinctly angular expressive face, sun-worn skin, short textured dark hair, rust-orange hiking jacket, olive scarf, compact headlamp resting above forehead. Curious, approachable confidence rather than military severity. File key trainers/fossil-hunter-cal.png.

### D. Environment preset

> Wide original 16:9 painted animation background, foreground/midground/distance with atmospheric perspective. A clear geographic focal point, varied organic foliage, realistic stone/wood construction, directional natural light, richly painted sky with cumulus cloud forms. No characters or UI unless specified. Keep lower 25–30% comparatively calm for dialogue or interface. Reference R1 for outdoor landscapes and R2 for architectural framing and materials.

Example — early woodland route:

> An inviting temperate woodland trail winding toward a distant hill, sunlight filtering through layers of oak and cedar foliage, a weathered wooden footbridge crossing a shallow stream, realistic ferns and small river rocks. Darker emerald foreground, warm stone and cool distant blue-green. Composition built around the original curved footpath, not a recreation of any existing game map.

### E. Narrative interior preset

> Original illustrated scene, 16:9 cinematic animation frame in the same world. Window-framed local view, practical furnishings, selective authentic analog-era details, strong directional natural light and graphic shadows, warm cream/wood colors, restrained accents. For reusable scene, leave foreground empty for separate character overlays. Reference R2 as primary; do not reproduce its apartment, pose or layout.

Example — professor's laboratory:

> A welcoming independent card-research lab in a modest coastal town, broad windows overlooking treetops, wooden workbench with card sorting trays, binders, a compact older CRT monitor, small analog measuring instruments, enamel desk lamp, notebooks and specimen cases. Bright morning sunlight and cool reflected shadow. Unoccupied, uncluttered central/lower area for dialogue UI. Unique original architecture and layout.

### F. Dramatic technology preset

> Original cinematic retro-analog setting, limited warm sunset and cool olive/charcoal tonal blocks, purposeful clean contour lines, bold cel shadow shapes on figures, curved structural framing, believable switches and gauges, matte painted metal. R3 is a selective mood reference; retain R2 character identity, and use R1/R2 world color when the scene is daylight. No copy of reference cockpit or existing vehicle design.

Example — industrial rival competition venue:

> A harbor-side technology club with a worn painted-steel balcony, analog score instruments, red indicator lamps and a view of calm ships beneath an amber sunset, quiet foreground card table, olive-gray structural frames, cream accents, clean shadow shapes and enough detail to feel functional. Original venue, no combat machinery.

### G. Deck box preset

> Tall 3:4 isolated original collectible card deck box, coherent shallow three-quarter product angle, complete rigid rectangular package silhouette, front panel as hand-painted illustration in the master visual language, matte printed paper, restrained dimensional edges, a controlled soft key light, fully transparent background, unlettered typography area reserved for later approved label. Readable at 108×144 pixels; no official package recreation, logo or existing character. Keep angle, scale and lighting consistent across every deck product.

Example — water-themed deck: painted ripples crossing a coastal inlet, turquoise through deep navy, sand-colored cliffs, one large focal wave motif, original printed design with a small warm accent.

### H. Booster pack preset

> Tall 3:4 isolated complete original slim foil wrapper, crimped ends, subtle folds and restrained reflective foil, consistent view, controlled lighting and transparent background. One painted elemental theme, clear visual silhouette at thumbnail size, no baked label or official branding; artwork distinct from deck box packaging. Reserve an intentional region for later approved typography.

Example — forest expansion: sun-dappled fern fronds, deep emerald canopy and amber light, one oversized botanical pattern, cream unprinted label area.

### I. Map and accessory presets (defer pending implementation)

Map: original painterly illustrated terrain aligned precisely to the supplied registered route base, 4:3; simplified landscape forms, recognizable water/land contrast, reduced texture under label regions, no text, markers, route lines or UI; keep correct coordinate positions.

Coin: original front-facing enamel/engraved circular collectible, centered, metallic edge with restrained highlights, one bold emblem visible at 24 px, transparent background, no textual writing or game icon reproduction.

Card back: original symmetric vertical 5:7 card-back artwork, bold geometric motif with period-print colors and subtle paper texture, clean border, no text or official symbols, no encoded card identity.

## 10. Consistency, provenance and approval workflow

### Establish reference anchors
- Lock a small style calibration batch: two regular NPCs, one adult specialist, one sunny outdoor scene, one interior, one original product box and pack; optional dramatic technology scene.
- Review character portrait sheets side by side at equal size. Approve line weight, face scale, anatomy, palette and shadow count. Approve one outdoor and one interior environment as anchors.
- Retain R1–R3 as style references and add only approved original generated anchor images. Use one exact approved character reference per character when making variants. Do not use unrelated generations as new style references.
- Generate in small batches of 4–8 related assets; compare to the approved anchor rather than relying on memory. Reject style drift before proceeding. Prefer image edit/reference workflows for revisions.
- For major recurring characters add a model sheet (front/three-quarter/profile, simple palette and costume details) and expression sheet only after base design approval. For background locations maintain a continuity sheet with landmark placement, time of day, materials and lighting.

### File organization (suggested, not automatically created)
```
art-source/
  ART_STYLE_GUIDE.md
  references/                 # authorized source refs or file IDs
  anchors/                    # approved style calibration images
  characters/<asset-id>/      # approved sheets, portraits, variations
  environments/<location-id>/
  products/<asset-id>/
  manifests/art-assets.json
  review/
assets/                       # only runtime exports; separately mounted
  trainers/
  decks/
  packs/
```

Keep historical artwork separate from original generated art in the manifest, not necessarily separate runtime paths. Manifest fields: asset_id, target_path, category, status (proposed/generated/review/approved/deployed/rejected), guide_version, subject brief, full prompt, reference file IDs, model/version, actual generation options if exposed, generation date, original/master location, export dimensions/format/bytes, hash, provenance/rights status, reviewer/date, revision note. Do not fabricate seed/model metadata if unavailable. Track alias relationships (e.g. campaign/CPU name variants) to reuse the same approved image under expected filenames.

### Review scorecard (proposed)

Score 0=fail, 1=needs revision, 2=passes for each:

| Check | Criterion |
|---|---|
| Style match | Consistent linework, cel shadow treatment, painting and texture |
| Palette / light | Appropriate local colors, believable lighting, no accidental global filter |
| Identity / subject | Correct brief, original distinctive design, consistency with approved model sheet |
| Composition | Clear focal point, correct crop and visual hierarchy |
| Technical output | Exact runtime dimensions, valid format/alpha, clean edges and filename |
| In-game readability | Portrait circular crop + 40/84/340 px; product 108×144; scene overlay where implemented |
| Provenance | Rights/source recorded; no imitation of official assets or misleading authenticity |
| Visual QA | No unwanted text, duplicate props, malformed anatomy, strange geometry or visible generation artifacts |

Accept at least 14/16 with **no zero** and mandatory passes on identity, technical output, provenance and in-game readability. If the asset lacks a renderer, mark in-game readability pending and do not mark deployed until implemented. This threshold is an editorial proposal, not an automated guarantee.

## 11. Batch order

1. Bug Catcher Sam, Lass Ivy, Youngster Ben and Fossil Hunter Cal are approved for use in their revised portraits with location backgrounds and varied poses. Preserve their relaxed early-story demeanor and use these portraits as style anchors.
2. Produce remaining 35 route portraits with approved continuity. Reuse filenames for aliases where required.
3. Validate authorized historical product media, then create only original products needed for uncovered or newly designed items; maintain packaging-view consistency.
4. Draft environmental concepts, beginning with forest trail and academy laboratory, but implement background loader and overlay specification before mass generation.
5. Consider optional legendary visual slots, side-trade characters, map, and accessories after deciding on renderer changes.
6. Retain procedural avatar customization, dynamic standings and localized UI unless there is a clear improvement case.

## 12. Scope and change control

This guide governs newly commissioned/original artwork. It supplements, not replaces, the previous inventory; it does not change game logic, official card images, the actual asset loader or the repository. Current implementation details derive from audited commit 0b13f6607c904909470fde4ec0633cad29f95d04; verify before deployment if the branch changes. The deployed TrueNAS mount was not inspected. The actual image model output and runtime appearance are not tested yet.

The guide is a proposed creative synthesis of the user-supplied visual references, including proposed swatches, sizes, quality thresholds and workflow. Finalize these choices after approval of calibration images. Any major change to character anatomy, line weight, color system, product view or background technique should increment guide version and be evaluated against existing approved assets before production continues.


### Legendary portrait review

Before generating a revision, attach the four trade partner portraits as the
style reference. Use the previous creature designs for anatomy and color only.
Group feathers into broad shapes like the trainers’ hair. Use tapered ink,
decisive cel shadows and small eye highlights. Reserve detailed brushwork for
the location. Reject realistic fur, individually rendered feather barbs,
glossy modeling and decorative additions absent from the brief.

Render all four alongside the trade partners in the [circular portrait sheet](artwork/portraits-quests.jpg).
Compare line weight, shadow edges, eye treatment, grain and silhouette at VS
and quest sizes. Check each animal against its design brief. Record any
remaining concerns with the submission. File and browser tests verify delivery
and cropping. Artistic approval requires separate visual review by the user.

### Regional gym maps and deck collections

Use the [Kanto map](artwork/gym-map.jpg) as the reference for future regions. Give each gym a gold-rimmed enamel emblem with a single bold silhouette for its regional specialty. Keep the 40 px rounded square target, gray locked state, gold next border, cleared check, selection outline and keyboard focus. Include the specialty in both tooltip and accessible name. Check the markers together at map scale against the actual terrain in both themes.

Use the [gym boxes](artwork/gym-decks.jpg) for lighting and composition. Paint a vertical 3:4 illustration with one distinct focal point, a shadowed lower fifth and no lettering. The game supplies the border, perspective and editable label. Check each crop for neighboring panels, then inspect the longest names and a 20-character player label at selection and battle sizes. Add the WebP under public/art/decks using the deck ID, trainer reward ID or cover- followed by the custom design ID. Run node tests/artwork.mjs after adding decks.

## Battle entrance Pokémon • Onix benchmark

Use [Onix](../public/art/entrances/gym1-69.webp) and [Dragonite](../public/art/entrances/base3-4.webp) together. Onix demonstrates how broken shadow edges and changes in line weight describe hard planes. Dragonite shows how the same lighting wraps around soft forms. Follow the [battle entrance skill](../.agents/skills/battle-entrance-art/SKILL.md) for the order of work.

| Reference | What to take from it |
|---|---|
| Latest player-supplied character artwork | Identity, proportions, pose, expression, markings and perspective. Keep a standing pose grounded when the reference shows planted feet. |
| Approved paintings | Fine ink pressure changes, warm upper edges, cooler reflected shadow, subtle local pigment variation and a readable silhouette. Adapt the brushwork to the material. |
| Trainer and venue | Light direction, scale and relationship to the other layers. Keep these elements out of the transparent master. |

### Successful Dragonite prompt

Onix's transparent master matched the generator output byte for byte. Its original prompt is unavailable. The following is the exact successful Dragonite request, with transparent background enabled separately. For future reference-based repaints, adapt the subject and visible pose details. Section 9A covers original designs.

> Repaint the user's standing Dragonite reference as one standalone transparent illustration. Keep the pose, proportions, gentle expression, rightward tail, teal wings, delicate antennae, raised paw and planted feet of the supplied artwork. Use the approved Onix painting in the style reference as the guide to fine varied ink contours, matte cel-painted forms, warm upper edges, cool reflected shadow and understated gouache texture. Make it look like a finished character cel from a hand-painted adventure film. Preserve the whole silhouette with breathing room. Dragonite only, no other characters, ground, lettering or scenery.

### Artistic acceptance

Compare at equal displayed height. On Dragonite, trace the antennae through their tips, follow the raised paw back to the shoulder, and check that the cream plates curve around the belly. Look for clear wing attachments and weight on both feet. Apply equivalent anatomy checks to each species. Check the jaw, gaze and limb count even where forms overlap. Reject uniform outlines, broad geometric highlights, global noise, glossy gradients and cutout halos.

Review the isolated master first and the complete encounter separately. Preserve the accepted pose and teammates between reviews. If the generator blocks an output, report the returned reason without guessing. Never silently replace a failed painting with procedural artwork. A direct import requires the user's choice to use the supplied artwork as-is.
