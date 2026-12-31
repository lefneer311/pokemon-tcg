# Painted player avatars
**[Woodland 21 · reference review](studies/21/README.md)** · [Compare with Laboratory](studies/21/benchmark.png) · [Workshop](previews/woodland-21.html)

See [quality tools and release commands](quality/README.md).
## Repository skills

For avatar tasks read the relevant SKILL.md files below even if automatic discovery is unavailable. Follow each applicable step in order. Start at fitting for renderer-only work or review for an evaluation. Repeat the artwork skill before every image request.

- [$avatar-artwork](.agents/skills/avatar-artwork/SKILL.md) prepares references and a fresh prompt.
- [$avatar-registration](.agents/skills/avatar-registration/SKILL.md) Use for anatomical mapping, calibration, anchor review and pose registration.
- [$avatar-regression](.agents/skills/avatar-regression/SKILL.md) Use for avatar defects, component swaps, regression testing or changes to the registry.
- [$avatar-inspection](.agents/skills/avatar-inspection/SKILL.md) Use for inspection studio, proof sheets, layer comparisons and visual evidence.
- [$avatar-release](.agents/skills/avatar-release/SKILL.md) Use for verifying, packaging or checking rollback of an approved avatar library.
- [$avatar-fitting](.agents/skills/avatar-fitting/SKILL.md) registers components and tests combinations.
- [$avatar-review](.agents/skills/avatar-review/SKILL.md) checks evidence, artistic quality and release eligibility.

**[Revision 20 · Woodland fit checks](studies/20/README.md)** · [Offline workshop](previews/woodland-20.html) · [Eye and frame proof](studies/20/proof.png)

**[Revision 19 · Woodland hair fittings](studies/19/README.md)** · [Offline workshop](previews/woodland-19.html) · [Brow comparisons](studies/19/brows.png)

**[Revision 18 · Woodland artistic review](studies/18/README.md)** · [Offline workshop](previews/woodland-18.html) · [Proof sheet](studies/18/proof.png)

[Production lifecycle and validation](production/README.md) · [Woodland status](trainers/woodland/README.md)


**[Revision 15 · studio review](studies/15/README.md)** · [Download the offline workshop](previews/studio.html) · [Nine portraits](studies/15/portraits.jpg) · [Blank heads](studies/15/bases.jpg) · [Color test](studies/15/pigments.jpg) · [Swaps](studies/15/wardrobe.jpg)

Download the raw HTML and open it locally. Select a trainer under **View**, then open **Artist calibration** to inspect the blank head. Choose **Back hair → Braid** to reveal the **Tie** color. The earlier studies below are retained for comparison.

[Revision 14 · nine trainers](studies/ensemble/README.md) · [Portrait sheet](studies/ensemble/nine.jpg) · [Calibration review](studies/ensemble/review.jpg)

[Revision 13 · relaxed shoulders and expression](studies/lab-13/sheet.png) · [Download studio](previews/studio.html)

[Revision 12 · interactive calibration](studies/lab-12/README.md) · [Studio HTML](previews/studio.html) · [Fitting sheet](studies/lab-12/sheet.png)

[Revision 11 · painted layers](studies/lab-11/README.md) · [Nine studio renders](studies/lab-11/sheet.png)

[Review the new laboratory painting](studies/lab-10/README.md) · [Compare with the approved portrait](studies/lab-10/comparison.png)

**Start with [mandatory prompt instructions](AGENTS.md) and [production requirements](PRODUCTION.md) before every generation or edit.** Revision 9 failed visual review. The left panel below is the reference. The center and right are rejected studies.

[Painting instructions and nine reference portraits](PAINTING.md) · [Fitting checklist](FIT-CHECKS.md)

[Preview gallery](previews/) · [Prototype library](avatars/) · [Art direction](https://github.com/lefneer311/pokemon-tcg/blob/feature/story-mode/docs/PTCG-Academy-Art-Style-Guide.md)

**Forward-facing proof of concept** — Download [studio.html](previews/studio.html) using Download raw file and open it in a browser. The file works offline. Use Save PNG to keep the current portrait. Selections last until reload.

![Reference, bare expression and assembled portrait](previews/comparison.png)

Run `node lab.mjs` after building to refresh the [laboratory portrait](previews/laboratory.png), expression study, comparison and [four face fittings](previews/fitting.png). The previous sixteen combinations remain below for regression review.

![Sixteen portraits composited in the workshop](previews/forward.png)

The workshop opens with editable [revision 11](studies/lab-11/README.md). Switch View to Master painting for the approved reference. Switch View to Layer editor for the previous prototype. The Revision 9 study button restores it. Mirror image reverses the trainer in both preview and export while keeping the scene fixed. Read [the fitting checklist](FIT-CHECKS.md) before producing new artwork. The columns show Artist, Cap, Spruce and Bow. Rows show Angular, Broad, Heart and Round. Use Hat in the paint palette to recolor any of the four. Cap replaces Honey and Poppy. Both hair layers follow the hat band and temple boundaries. Bow sits on top of the hairstyle.

[Inspect the Broad and Summit neckline at full resolution](previews/broad-summit.png).

The prototype includes 66 legacy layers and scenes plus the new laboratory parts. It tests one forward pose. No game update or TrueNAS installation is needed. The story-mode client does not yet read this library.

Run `node build.mjs` to embed the manifest and WebP layers in the standalone workshop. Edit `studio.template.html` to change placement logic, paint controls or render order. Run `node check.mjs` with Playwright installed and CHROMIUM set to the browser executable. Color channels use the painted palette to identify tints, so extreme shifts can also tint adjacent details. The glasses and hair overlaps remain experimental.

## Where artwork goes

- `previews/` holds rendered examples and comparison sheets for review. These flattened images stay out of the game.
- `avatars/` holds prototype layers, backgrounds, textures and the manifest. Empty folders have .gitkeep markers.
- Pose layers share a 1024 × 1024 transparent canvas. Preserve the canvas bounds when exporting so the layers align. Keep front and rear hair separate.

## TrueNAS

Keep GAME_REF set to feature/story-mode. This independent branch contains no game server. The game reads the existing assets mount as read-only.

Once a compatible renderer and a library release are available, copy only the avatars folder into `/mnt/vApps/ptcg-academy/assets/`. The manifest should land at `/mnt/vApps/ptcg-academy/assets/avatars/manifest.json`. Do not copy the surrounding GitHub archive folder.

For incremental updates, keep a single-branch checkout on a workstation and run the following from the parent directory of that checkout. Substitute your local mount of the TrueNAS assets share for /path/to/assets.

```sh
git clone --single-branch --branch artwork/avatars --depth 1 https://github.com/lefneer311/pokemon-tcg.git ptcg-art
# On subsequent updates, skip the clone.
git -C ptcg-art pull --ff-only
rsync -rtc --exclude=.gitkeep ptcg-art/avatars/ /path/to/assets/avatars/
```

The sync copies new and changed files and leaves unrelated files in place.
